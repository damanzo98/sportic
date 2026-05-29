import { NextResponse } from 'next/server';
import { addUser, findUser } from '@/lib/users';

export async function POST(req: Request) {
  try {
    const { username, password } = await req.json();
    if (!username || !password) return NextResponse.json({ ok: false, error: 'missing' }, { status: 400 });
    const exists = await findUser(username);
    if (exists) return NextResponse.json({ ok: false, error: 'exists' }, { status: 400 });
    await addUser(username, password, 'user');
    return NextResponse.json({ ok: true });
  } catch (e) { return NextResponse.json({ ok: false, error: String(e) }, { status: 500 }); }
}
