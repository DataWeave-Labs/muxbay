import type { NextApiRequest, NextApiResponse } from 'next';
import { agyProvider } from '@/lib/providers/agy';
import { checkAgentAvailabilityForPanelType, toAgentAvailabilityError } from '@/lib/agent-availability';
import { getActiveWorkspaceId } from '@/lib/workspace-store';
import { createLogger } from '@/lib/logger';

const log = createLogger('agy-launch-command');

const WORKSPACE_ID_RE = /^[A-Za-z0-9_-]{1,128}$/;

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const body = req.body as { workspaceId?: unknown; resumeSessionId?: unknown } | undefined;
  const bodyWorkspaceId = typeof body?.workspaceId === 'string' && body.workspaceId.trim()
    ? body.workspaceId.trim()
    : null;
  if (bodyWorkspaceId && !WORKSPACE_ID_RE.test(bodyWorkspaceId)) {
    return res.status(400).json({ error: 'Invalid workspace ID' });
  }
  const resumeSessionId = typeof body?.resumeSessionId === 'string' && body.resumeSessionId.trim()
    ? body.resumeSessionId.trim()
    : null;
  if (resumeSessionId && !agyProvider.isValidSessionId(resumeSessionId)) {
    return res.status(400).json({ error: 'Invalid session ID' });
  }
  const workspaceId = bodyWorkspaceId ?? await getActiveWorkspaceId();
  try {
    const availability = await checkAgentAvailabilityForPanelType(agyProvider.panelType);
    if (!availability.ok) return res.status(availability.status).json(toAgentAvailabilityError(availability));
    const command = resumeSessionId
      ? await agyProvider.buildResumeCommand(resumeSessionId, { workspaceId: workspaceId ?? undefined })
      : await agyProvider.buildLaunchCommand({ workspaceId: workspaceId ?? undefined });
    return res.status(200).json({ command });
  } catch (err) {
    log.error(`agy launch command build failed: ${err instanceof Error ? err.message : err}`);
    return res.status(500).json({ error: 'Failed to build Gemini launch command' });
  }
};

export default handler;
