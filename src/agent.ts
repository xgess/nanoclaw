import { query } from '@anthropic-ai/claude-agent-sdk';

import { WORKSPACE_DIR } from './config.js';
import { getSessionId, setSessionId } from './db.js';
import { logger } from './logger.js';

export async function runQuery(
  prompt: string,
  onResult: (text: string) => void,
): Promise<void> {
  const sessionId = getSessionId();
  let newSessionId: string | undefined;

  logger.info(
    { sessionId: sessionId || 'new', promptLength: prompt.length },
    'Starting agent query',
  );

  for await (const message of query({
    prompt,
    options: {
      cwd: WORKSPACE_DIR,
      resume: sessionId,
      allowedTools: [
        'Bash',
        'Read',
        'Write',
        'Edit',
        'Glob',
        'Grep',
        'WebSearch',
        'WebFetch',
        'Task',
        'TaskOutput',
        'TaskStop',
        'NotebookEdit',
      ],
      permissionMode: 'bypassPermissions',
      allowDangerouslySkipPermissions: true,
    },
  })) {
    if (message.type === 'system' && message.subtype === 'init') {
      newSessionId = message.session_id;
      logger.info({ sessionId: newSessionId }, 'Session initialized');
    }

    if (message.type === 'result' && 'result' in message) {
      const text = (message as { result?: string }).result;
      if (text) {
        logger.info({ length: text.length }, 'Agent result');
        onResult(text);
      }
    }
  }

  if (newSessionId) {
    setSessionId(newSessionId);
  }
}
