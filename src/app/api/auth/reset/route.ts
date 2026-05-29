import { NextResponse } from 'next/server';
import { verifyPassword, setPassword, findUser } from '@/lib/users';
import { getServerSecret } from '@/lib/config';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { username, oldPassword, newPassword } = body;
    if (!username || !newPassword) return NextResponse.json({ ok: false, error: 'missing' }, { status: 400 });

    // if oldPassword provided, verify it
    if (oldPassword) {
      const ok = await verifyPassword(username, oldPassword);
      if (!ok) return NextResponse.json({ ok: false, error: 'invalid_old_password' }, { status: 401 });
      await setPassword(username, newPassword);
      return NextResponse.json({ ok: true });
    }

    // otherwise allow reset if secret header matches server secret
    const secret = await getServerSecret();
    const key = req.headers.get('x-sportric-secret') || '';
    if (key !== secret) return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
    const u = await findUser(username);
    if (!u) return NextResponse.json({ ok: false, error: 'not_found' }, { status: 404 });
    await setPassword(username, newPassword);
    return NextResponse.json({ ok: true });
  } catch (e) { return NextResponse.json({ ok: false, error: String(e) }, { status: 500 }); }
}
