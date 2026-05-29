import { NextResponse } from 'next/server';
import { sign, verify } from '@/lib/jwt';
import { verifyPassword, findUser } from '@/lib/users';

export async function POST(req: Request) {
  try {
    const { username, password } = await req.json();
    if (!username || !password) return NextResponse.json({ ok: false, error: 'missing' }, { status: 400 });
    const ok = await verifyPassword(username, password);
    if (!ok) return NextResponse.json({ ok: false, error: 'invalid_credentials' }, { status: 401 });
    const u = await findUser(username);
    const token = await sign({ username: u.username, role: u.role });
    return NextResponse.json({ ok: true, token });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const auth = req.headers.get('authorization') || '';
    if (!auth.startsWith('Bearer ')) return NextResponse.json({ ok: false }, { status: 401 });
    const token = auth.slice(7);
    const p = await verify(token);
    if (!p) return NextResponse.json({ ok: false }, { status: 401 });
    return NextResponse.json({ ok: true, user: p });
  } catch (e) { return NextResponse.json({ ok: false, error: String(e) }, { status: 500 }); }
}
