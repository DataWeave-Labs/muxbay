import type { NextApiRequest, NextApiResponse } from 'next';
import { addTabToPane, updateTabAgentSessionId } from '@/lib/layout-store';
import { getActiveWorkspaceId, getWorkspaceById } from '@/lib/workspace-store';
import { getStatusManager } from '@/lib/status-manager';
import { getProviderByPanelType } from '@/lib/providers';
import { checkAgentAvailabilityForPanelType, toAgentAvailabilityError } from '@/lib/agent-availability';
import { createGitWorktree, removeGitWorktree } from '@/lib/git-worktree';
import { scheduleInitialPromptDelivery } from '@/lib/initial-prompt-delivery';
import { sendKeys } from '@/lib/tmux';
import { createLogger } from '@/lib/logger';
import { isSafeBrowserUrl } from '@/lib/url-safety';
import type { ITabWorktree } from '@/types/terminal';

const log = createLogger('layout');

const SHELL_READY_DELAY_MS = 500;

interface IWorktreeRequestInput {
  branchName?: unknown;
  baseBranch?: unknown;
  useExistingBranch?: unknown;
}

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const wsId = (req.query.workspace as string) || await getActiveWorkspaceId();
  if (!wsId) {
    return res.status(400).json({ error: 'No workspace found' });
  }

  const paneId = req.query.paneId as string;
  const { name, cwd, panelType, command, resumeSessionId, worktree, initialPrompt, profileId, webUrl } = req.body ?? {};

  if (webUrl !== undefined && webUrl !== '') {
    if (!isSafeBrowserUrl(webUrl)) {
      return res.status(400).json({ error: 'webUrl must be a valid http(s) or file URL' });
    }
  }

  const provider = resumeSessionId ? getProviderByPanelType(panelType ?? 'claude-code') : null;
  if (resumeSessionId) {
    if (!provider) {
      return res.status(400).json({ error: 'Unknown panel type for resume' });
    }
    if (!provider.isValidSessionId(resumeSessionId)) {
      return res.status(400).json({ error: 'Invalid session ID format' });
    }
  }
  const availability = await checkAgentAvailabilityForPanelType(provider?.panelType ?? panelType);
  if (!availability.ok) {
    return res.status(availability.status).json(toAgentAvailabilityError(availability));
  }

  let createdWorktree: ITabWorktree | undefined;
  if (worktree && typeof worktree === 'object') {
    const wtInput = worktree as IWorktreeRequestInput;
    const branchName = typeof wtInput.branchName === 'string' ? wtInput.branchName.trim() : '';
    const baseBranch = typeof wtInput.baseBranch === 'string' ? wtInput.baseBranch.trim() : '';
    const useExistingBranch = wtInput.useExistingBranch === true;

    const ws = await getWorkspaceById(wsId);
    const repoDir = ws?.directories?.[0] || (typeof cwd === 'string' ? cwd : '');
    if (!repoDir) {
      return res.status(400).json({ error: 'not-git-repo', message: 'Workspace directory not found' });
    }

    try {
      createdWorktree = await createGitWorktree({ repoDir, branchName, baseBranch, useExistingBranch });
    } catch (err) {
      const code = (err as { code?: string })?.code;
      const message = err instanceof Error ? err.message : 'Failed to create git worktree';
      if (code === 'branch-exists') {
        return res.status(409).json({ error: code, message });
      }
      if (code === 'invalid-branch-name' || code === 'invalid-base-branch' || code === 'not-git-repo' || code === 'base-branch-not-found') {
        return res.status(400).json({ error: code, message });
      }
      log.error(`worktree creation failed: ${message}`);
      return res.status(500).json({ error: 'worktree-create-failed', message });
    }
  }

  try {
    const tab = await addTabToPane(
      wsId,
      paneId,
      name,
      cwd,
      panelType,
      command,
      resumeSessionId,
      {
        worktree: createdWorktree,
        profileId: typeof profileId === 'string' && profileId.trim() ? profileId.trim() : undefined,
        webUrl: typeof webUrl === 'string' && webUrl ? webUrl : undefined,
      },
    );
    if (!tab) {
      if (createdWorktree) {
        await removeGitWorktree(createdWorktree, { force: true }).catch(() => {});
      }
      return res.status(404).json({ error: 'Pane not found' });
    }

    if (resumeSessionId && provider && !command) {
      provider.writeSessionId(tab, resumeSessionId);
      await updateTabAgentSessionId(tab.sessionName, provider, resumeSessionId);
    }

    if (tab.panelType !== 'web-browser') {
      const tabProvider = getProviderByPanelType(tab.panelType);
      getStatusManager().registerTab(tab.id, {
        cliState: 'inactive',
        workspaceId: wsId,
        tabName: tab.name,
        tmuxSession: tab.sessionName,
        panelType: tab.panelType,
        agentProviderId: tabProvider?.id,
        agentSessionId: tabProvider?.readSessionId(tab) ?? null,
        lastEvent: null,
        eventSeq: 0,
      });
      if (command) {
        getStatusManager().markAgentLaunch(tab.id);
      }
      if (typeof initialPrompt === 'string' && initialPrompt.trim() && !resumeSessionId) {
        scheduleInitialPromptDelivery({
          tabId: tab.id,
          sessionName: tab.sessionName,
          panelType: tab.panelType,
          hasCommand: Boolean(command),
          prompt: initialPrompt,
        });
      }
    }

    if (resumeSessionId && provider && !command) {
      setTimeout(async () => {
        try {
          const resumeCmd = await provider.buildResumeCommand(resumeSessionId, { workspaceId: wsId });
          await sendKeys(tab.sessionName, resumeCmd);
          getStatusManager().markAgentLaunch(tab.id);
        } catch (err) {
          log.warn(`resume sendKeys failed: ${err instanceof Error ? err.message : err}`);
        }
      }, SHELL_READY_DELAY_MS);
    }

    return res.status(200).json(tab);
  } catch (err) {
    if (createdWorktree) {
      await removeGitWorktree(createdWorktree, { force: true }).catch(() => {});
    }
    log.error(`tab creation failed: ${err instanceof Error ? err.message : err}`);
    return res.status(500).json({ error: 'Failed to create tab' });
  }
};

export default handler;
