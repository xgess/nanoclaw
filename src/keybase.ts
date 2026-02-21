import { spawn, execFileSync } from 'child_process';

import {
  KEYBASE_USERNAME,
  KEYBASE_PAPERKEY,
  KEYBASE_CHANNEL,
  KEYBASE_ALLOW_FROM,
} from './config.js';
import { logger } from './logger.js';
import { KeybaseChannel, KeybaseMessage } from './types.js';

let replyChannel: KeybaseChannel | null = null;

export function authenticate(): void {
  if (!KEYBASE_USERNAME || !KEYBASE_PAPERKEY) {
    throw new Error('KEYBASE_USERNAME and KEYBASE_PAPERKEY must be set');
  }
  execFileSync('keybase', [
    'oneshot',
    '--username',
    KEYBASE_USERNAME,
    '--paperkey',
    KEYBASE_PAPERKEY,
  ]);
  logger.info({ username: KEYBASE_USERNAME }, 'Keybase authenticated');
}

export function sendMessage(text: string): void {
  const channel = replyChannel || { name: KEYBASE_CHANNEL };
  const payload = JSON.stringify({
    method: 'send',
    params: { options: { channel, message: { body: text } } },
  });
  execFileSync('keybase', ['chat', 'api'], { input: payload });
}

export function listen(onMessage: (msg: KeybaseMessage) => void): void {
  const proc = spawn('keybase', ['chat', 'api-listen'], {
    stdio: ['ignore', 'pipe', 'inherit'],
  });

  let buffer = '';
  proc.stdout.on('data', (chunk: Buffer) => {
    buffer += chunk.toString();
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (!line.trim()) continue;
      try {
        const data = JSON.parse(line);
        if (data.type !== 'chat' || !data.msg) continue;

        const msg = data.msg;
        if (msg.sender?.username === KEYBASE_USERNAME) continue;
        if (KEYBASE_ALLOW_FROM && msg.sender?.username !== KEYBASE_ALLOW_FROM)
          continue;
        if (KEYBASE_CHANNEL && msg.channel?.name !== KEYBASE_CHANNEL) continue;
        if (msg.content?.type !== 'text') continue;

        if (!replyChannel) replyChannel = msg.channel;

        onMessage({
          id: msg.id,
          channel: msg.channel,
          sender: msg.sender.username,
          content: msg.content.text.body,
          timestamp: msg.sent_at,
        });
      } catch {
        logger.warn('Failed to parse keybase message line');
      }
    }
  });

  proc.on('close', (code) => {
    logger.error({ code }, 'keybase api-listen exited, restarting in 5s');
    setTimeout(() => listen(onMessage), 5000);
  });
}
