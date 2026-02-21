import path from 'path';

export const KEYBASE_USERNAME = process.env.KEYBASE_USERNAME || '';
export const KEYBASE_PAPERKEY = process.env.KEYBASE_PAPERKEY || '';
export const KEYBASE_CHANNEL = process.env.KEYBASE_CHANNEL || '';
export const KEYBASE_ALLOW_FROM = process.env.KEYBASE_ALLOW_FROM || '';
export const ASSISTANT_NAME = process.env.ASSISTANT_NAME || 'Claude';

const PROJECT_ROOT = process.cwd();
export const STORE_DIR = path.resolve(PROJECT_ROOT, 'store');
export const WORKSPACE_DIR = path.resolve(PROJECT_ROOT, 'workspace');
