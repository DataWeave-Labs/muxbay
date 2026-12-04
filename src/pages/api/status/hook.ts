import type { NextApiRequest, NextApiResponse } from 'next';
import { verifyCliToken } from '@/lib/cli-token';
import { getStatusManager } from '@/lib/status-manager';
import { createLogger } from '@/lib/logger';
import { isRequestAllowed } from '@/lib/access-filter';
import { isAllowedJsonlPath, sanitizeAllowedJsonlPath } from '@/lib/path-validation';
import type { IAgentHookTranslation } from '@/lib/providers/types';
import { translateClaudeHookPayload } from '@/lib/providers/claude/hook-handler';
import { processCodexHookPayload, shouldEmitCodexHookEvent } from '@/lib/providers/codex/hook-handler';
import { codexHookEvents } from '@/lib/providers/codex/hook-events';
import {
  translatePiHookEvent,
  processHookSessionSwitch,
} from '@/lib/providers/pi/hook-handler';
import { piHookEvents } from '@/lib/providers/pi/hook-events';
import { translateAgyHookEvent } from '@/lib/providers/agy/hook-handler';
import { agyHookEvents } from '@/lib/providers/agy/hook-events';

const log = createLogger('hooks');

const sanitizeTranslationPaths = (
  translation: IAgentHookTranslation,
): IAgentHookTranslation => {
  if (translation.meta && typeof translation.meta.jsonlPath === 'string') {
    const safe = sanitizeAllowedJsonlPath(translation.meta.jsonlPath);
    if (safe) translation.meta.jsonlPath = safe;
    else delete translation.meta.jsonlPath;
  }
  if (translation.sessionInfo && typeof translation.sessionInfo.jsonlPath === 'string') {
    translation.sessionInfo.jsonlPath = sanitizeAllowedJsonlPath(translation.sessionInfo.jsonlPath);
  }
  return translation;
};

const handleClaudeHook = async (req: NextApiRequest, res: NextApiResponse) => {
  const body = req.body ?? {};
  const querySession = typeof req.query.tmuxSession === 'string' ? req.query.tmuxSession : '';
  const bodySession = typeof body.session === 'string' ? body.session : '';
  const session = querySession || bodySession;
  const queryEvent = typeof req.query.event === 'string' ? req.query.event : '';
  const bodyEvent = typeof body.event === 'string' ? body.event : '';
  const rawEvent = queryEvent || bodyEvent;

  if (rawEvent === 'poll' || !session) {
    log.debug({ body }, 'poll trigger');
    getStatusManager().poll().catch((err) => {
      log.error({ err }, 'Poll trigger failed');
    });
    return res.status(204).end();
  }

  const translation = sanitizeTranslationPaths(translateClaudeHookPayload(body, queryEvent || undefined));
  if (!translation.meta && !translation.event) {
    log.debug({ rawEvent, session, hookEventName: body.hook_event_name }, 'claude hook ignored');
    return res.status(204).end();
  }

  const statusManager = getStatusManager();
  const accepted = await statusManager.shouldAcceptProviderHook(
    'claude',
    session,
    translation.meta?.sessionId,
    { isSessionStart: translation.event?.kind === 'session-start' },
  );
  if (!accepted) {
    log.debug(
      { session, rawEvent, sessionId: translation.meta?.sessionId },
      'claude hook skipped (foreign/subagent session)',
    );
    return res.status(204).end();
  }

  const applied = translation.meta
    ? statusManager.applyAgentHookMeta('claude', session, translation.meta)
    : true;
  if (!applied) {
    log.debug({ session, rawEvent, reason: 'unknown-session' }, 'claude hook skipped');
    return res.status(204).end();
  }

  if (translation.event) {
    statusManager.handleProviderEvent('claude', session, translation.event);
  }
  return res.status(204).end();
};

const handleCodexHook = async (req: NextApiRequest, res: NextApiResponse) => {
  const tmuxSession = req.query.tmuxSession;
  if (typeof tmuxSession !== 'string' || !tmuxSession) {
    log.warn({ event: req.body?.hook_event_name }, 'codex hook missing tmuxSession');
    return res.status(400).json({ error: 'missing tmuxSession' });
  }
  const payload = req.body ?? {};
  log.debug(
    { tmuxSession, event: payload.hook_event_name, source: payload.source },
    `codex ${payload.hook_event_name ?? 'unknown'}`,
  );
  const statusManager = getStatusManager();
  const { result, translation: rawTranslation } = processCodexHookPayload(payload);
  const translation = sanitizeTranslationPaths(rawTranslation);
  const accepted = await statusManager.shouldAcceptProviderHook(
    'codex',
    tmuxSession,
    translation.meta?.sessionId,
    { isSessionStart: payload.hook_event_name === 'SessionStart' },
  );
  if (!accepted) {
    log.debug(
      { tmuxSession, event: payload.hook_event_name, sessionId: translation.meta?.sessionId },
      'codex hook skipped (foreign/subagent session)',
    );
    return res.status(204).end();
  }
  const applied = translation.meta
    ? statusManager.applyAgentHookMeta('codex', tmuxSession, translation.meta)
    : null;
  if (!applied) {
    log.debug({ tmuxSession, event: payload.hook_event_name, reason: 'unknown-session' }, 'codex hook skipped');
    return res.status(204).end();
  }
  if (translation.sessionInfo) {
    codexHookEvents.emit('session-info', tmuxSession, translation.sessionInfo);
    if (translation.clearSession) codexHookEvents.emit('session-clear', tmuxSession);
  }
  if (!result.ok) {
    log.debug({ tmuxSession, event: payload.hook_event_name, reason: result.reason }, 'codex hook skipped');
  }
  if (translation.event && shouldEmitCodexHookEvent(payload, applied.cliState)) {
    statusManager.handleProviderEvent('codex', tmuxSession, translation.event);
  }
  return res.status(204).end();
};

const handlePiHook = async (req: NextApiRequest, res: NextApiResponse, providerId = 'pi') => {
  const tmuxSession = req.query.tmuxSession;
  if (typeof tmuxSession !== 'string' || !tmuxSession) {
    log.warn({ event: req.body?.event }, `${providerId} hook missing tmuxSession`);
    return res.status(400).json({ error: 'missing tmuxSession' });
  }
  log.debug({ event: req.body?.event, tmuxSession }, `${providerId} hook received`);
  // TUI in-app session switch (e.g. /resume) fires session_before_switch with
  // the target jsonl path before re-binding the session. Resolve the session
  // meta from that file so the tab immediately follows the new session.
  const statusManager = getStatusManager();
  if (req.body?.event === 'session_before_switch') {
    const target = typeof req.body.targetSessionFile === 'string' ? req.body.targetSessionFile : null;
    if (target && isAllowedJsonlPath(target)) {
      const meta = await processHookSessionSwitch(target);
      if (meta) {
        const acceptedSwitch = await statusManager.shouldAcceptProviderHook(
          providerId,
          tmuxSession,
          meta.sessionId,
          { isSessionStart: true },
        );
        if (!acceptedSwitch) {
          log.debug(
            { tmuxSession, sessionId: meta.sessionId },
            `${providerId} session switch skipped (foreign/subagent session)`,
          );
          return res.status(204).end();
        }
        log.debug({ tmuxSession, sessionId: meta.sessionId, jsonlPath: meta.jsonlPath }, `${providerId} session switch applied`);
        statusManager.applyAgentHookMeta(providerId, tmuxSession, meta);
        return res.status(204).end();
      }
    }
  }
  const translation = sanitizeTranslationPaths(translatePiHookEvent(req.body ?? {}));
  const accepted = await statusManager.shouldAcceptProviderHook(
    providerId,
    tmuxSession,
    translation.meta?.sessionId,
    { isSessionStart: translation.event?.kind === 'session-start' },
  );
  if (!accepted) {
    log.debug(
      { tmuxSession, event: req.body?.event, sessionId: translation.meta?.sessionId },
      `${providerId} hook skipped (foreign/subagent session)`,
    );
    return res.status(204).end();
  }
  const applied = translation.meta
    ? statusManager.applyAgentHookMeta(providerId, tmuxSession, translation.meta)
    : true;
  if (!applied) {
    log.debug({ tmuxSession, event: req.body?.event, reason: 'unknown-session' }, `${providerId} hook skipped`);
    return res.status(204).end();
  }
  if (translation.sessionInfo) piHookEvents.emit('session-info', tmuxSession, translation.sessionInfo);
  if (translation.event) statusManager.handleProviderEvent(providerId, tmuxSession, translation.event);
  return res.status(204).end();
};

const handleAgyHook = async (req: NextApiRequest, res: NextApiResponse) => {
  const tmuxSession = req.query.tmuxSession;
  if (typeof tmuxSession !== 'string' || !tmuxSession) {
    log.warn({ event: req.query.event ?? req.body?.hookEventName }, 'agy hook missing tmuxSession');
    return res.status(400).json({ error: 'missing tmuxSession' });
  }
  log.debug({ event: req.query.event ?? req.body?.hookEventName, tmuxSession }, 'agy hook received');
  const translation = sanitizeTranslationPaths(translateAgyHookEvent(req.body ?? {}, req.query.event));
  const statusManager = getStatusManager();
  const accepted = await statusManager.shouldAcceptProviderHook(
    'agy',
    tmuxSession,
    translation.meta?.sessionId,
    { isSessionStart: translation.event?.kind === 'session-start' },
  );
  if (!accepted) {
    log.debug(
      { tmuxSession, event: req.query.event, sessionId: translation.meta?.sessionId },
      'agy hook skipped (foreign/subagent session)',
    );
    return res.status(204).end();
  }
  const applied = translation.meta
    ? statusManager.applyAgentHookMeta('agy', tmuxSession, translation.meta)
    : true;
  if (!applied) {
    log.debug({ tmuxSession, event: req.query.event, reason: 'unknown-session' }, 'agy hook skipped');
    return res.status(204).end();
  }
  if (translation.sessionInfo) agyHookEvents.emit('session-info', tmuxSession, translation.sessionInfo);
  if (translation.event) statusManager.handleProviderEvent('agy', tmuxSession, translation.event);
  return res.status(204).end();
};

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method not allowed' });
  }
  if (!verifyCliToken(req)) {
    return res.status(403).json({ error: 'forbidden' });
  }
  if (!isRequestAllowed(req.socket.remoteAddress)) {
    return res.status(403).json({ error: 'forbidden' });
  }

  const provider = typeof req.query.provider === 'string' ? req.query.provider : 'claude';
  if (provider === 'codex') return await handleCodexHook(req, res);
  if (provider === 'pi') return await handlePiHook(req, res, 'pi');
  if (provider === 'omp') return await handlePiHook(req, res, 'omp');
  if (provider === 'agy') return await handleAgyHook(req, res);
  return await handleClaudeHook(req, res);
};

export default handler;
