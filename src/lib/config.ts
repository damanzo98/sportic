import fs from 'fs/promises';
import path from 'path';

const CONFIG_FILE = path.join(process.cwd(), 'data', 'config.json');

export async function getServerSecret(): Promise<string> {
  try {
    const txt = await fs.readFile(CONFIG_FILE, 'utf-8');
    const obj = JSON.parse(txt);
    if (obj && typeof obj.sportric_secret === 'string' && obj.sportric_secret.length) return obj.sportric_secret;
  } catch (e) {
    // ignore
  }
  return process.env.SPORTRIC_SECRET || 'dev-secret';
}

export async function setServerSecret(secret: string) {
  await fs.mkdir(path.dirname(CONFIG_FILE), { recursive: true });
  const obj = { sportric_secret: secret };
  await fs.writeFile(CONFIG_FILE, JSON.stringify(obj, null, 2), 'utf-8');
}

export async function readConfig(): Promise<any> {
  try {
    const txt = await fs.readFile(CONFIG_FILE, 'utf-8');
    return JSON.parse(txt);
  } catch (e) { return null; }
}
