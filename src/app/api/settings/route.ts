import { NextResponse } from 'next/server';
import { getServerSecret, setServerSecret, readConfig } from '@/lib/config';

export async function GET() {
  try {
    const cfg = await readConfig();
    return NextResponse.json({ ok: true, config: cfg || null });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const secret = await getServerSecret();
    const key = (req.headers.get('x-sportric-secret') || '');
    if (key !== secret) return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });

    const body = await req.json();
    const newSecret = String(body.secret || '');
    if (!newSecret || newSecret.length < 6) return NextResponse.json({ ok: false, error: 'secret too short' }, { status: 400 });
    await setServerSecret(newSecret);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
