import fs from 'fs';

import { runQuery } from './agent.js';
import { WORKSPACE_DIR } from './config.js';
import { initDatabase, storeMessage } from './db.js';
import { authenticate, listen, sendMessage } from './keybase.js';
import { logger } from './logger.js';

let processing = false;
const pendingMessages: string[] = [];

async function handleMessage(text: string): Promise<void> {
  if (processing) {
    pendingMessages.push(text);
    return;
  }

  processing = true;
  try {
    let prompt = text;
    while (true) {
      await runQuery(prompt, (result) => {
        sendMessage(result);
      });
      if (pendingMessages.length === 0) break;
      prompt = pendingMessages.splice(0, pendingMessages.length).join('\n\n');
    }
  } catch (err) {
    logger.error({ err }, 'Agent error');
    try {
      sendMessage('Something went wrong processing that message.');
    } catch {
      /* ignore send failure */
    }
  } finally {
    processing = false;
  }
}

async function main(): Promise<void> {
  initDatabase();
  fs.mkdirSync(WORKSPACE_DIR, { recursive: true });

  logger.info('Authenticating with Keybase...');
  authenticate();

  listen((msg) => {
    logger.info(
      { sender: msg.sender, length: msg.content.length },
      'Message received',
    );
    storeMessage({
      id: String(msg.id),
      sender: msg.sender,
      content: msg.content,
      timestamp: new Date(msg.timestamp * 1000).toISOString(),
      is_bot_message: false,
    });
    handleMessage(msg.content);
  });

  logger.info('NanoClaw running, listening for Keybase messages');
}

const shutdown = () => {
  logger.info('Shutting down');
  process.exit(0);
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

main().catch((err) => {
  logger.error({ err }, 'Failed to start NanoClaw');
  process.exit(1);
});
