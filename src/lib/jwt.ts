import crypto from 'crypto';
import { getServerSecret } from './config';

export async function sign(payload: Record<string, any>): Promise<string> {
  const secret = await getServerSecret();
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify({ ...payload, iat: Math.floor(Date.now()/1000) })).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${sig}`;
}

export async function verify(token: string): Promise<Record<string, any> | null> {
  try {
    const secret = await getServerSecret();
    const [header, body, sig] = token.split('.');
    const expected = crypto.createHmac('sha256', secret).update(`${header}.${body}`).digest('base64url');
    if (expected !== sig) return null;
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf-8'));
    return payload;
  } catch (e) { return null; }
}
