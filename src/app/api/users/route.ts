import { NextResponse } from 'next/server';
import { listUsers, addUser, deleteUser, updateRole, setPassword, findUser } from '@/lib/users';
import { verify } from '@/lib/jwt';
import { getServerSecret } from '@/lib/config';

async function requireAdmin(req: Request) {
  const auth = req.headers.get('authorization') || '';
  if (auth.startsWith('Bearer ')) {
    const token = auth.slice(7);
    const p: any = await verify(token);
    if (p && p.role === 'admin') return true;
  }
  const key = req.headers.get('x-sportric-secret') || '';
  const secret = await getServerSecret();
  if (key && key === secret) return true;
  return false;
}

export async function GET(req: Request) {
  try {
    const ok = await requireAdmin(req);
    if (!ok) return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
    const users = await listUsers();
    const out = users.map(u => ({ username: u.username, role: u.role }));
    return NextResponse.json({ ok: true, users: out });
  } catch (e) { return NextResponse.json({ ok: false, error: String(e) }, { status: 500 }); }
}

export async function POST(req: Request) {
  try {
    const ok = await requireAdmin(req);
    if (!ok) return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
    const body = await req.json();
    const { action, username, role, password } = body;
    if (!action || !username) return NextResponse.json({ ok: false, error: 'missing' }, { status: 400 });
    if (action === 'create') {
      if (!password) return NextResponse.json({ ok: false, error: 'missing_password' }, { status: 400 });
      const u = await findUser(username);
      if (u) return NextResponse.json({ ok: false, error: 'exists' }, { status: 400 });
      await addUser(username, password, role || 'user');
      return NextResponse.json({ ok: true });
    }
    if (action === 'setPassword') {
      if (!password) return NextResponse.json({ ok: false, error: 'missing_password' }, { status: 400 });
      await setPassword(username, password);
      return NextResponse.json({ ok: true });
    }
    if (action === 'updateRole') {
      if (!role) return NextResponse.json({ ok: false, error: 'missing_role' }, { status: 400 });
      await updateRole(username, role);
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ ok: false, error: 'unknown_action' }, { status: 400 });
  } catch (e) { return NextResponse.json({ ok: false, error: String(e) }, { status: 500 }); }
}

export async function DELETE(req: Request) {
  try {
    const ok = await requireAdmin(req);
    if (!ok) return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
    const body = await req.json();
    const { username } = body;
    if (!username) return NextResponse.json({ ok: false, error: 'missing' }, { status: 400 });
    await deleteUser(username);
    return NextResponse.json({ ok: true });
  } catch (e) { return NextResponse.json({ ok: false, error: String(e) }, { status: 500 }); }
}
