import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { getServerSecret } from '@/lib/config';

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

export async function POST(req: Request) {
  try {
    const secret = await getServerSecret();
    const auth = req.headers.get('authorization') || '';
    let okAuth = false;
    if (auth.startsWith('Bearer ')) {
      const token = auth.slice(7);
      try {
        const { verify } = await import('@/lib/jwt');
        const p = await verify(token);
        if (p && p.username) okAuth = true;
      } catch (e) { okAuth = false; }
    }
    if (!okAuth) {
      const key = (req.headers.get("x-sportric-secret") || "");
      if (key === secret) okAuth = true;
    }
    if (!okAuth) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });

    const { filename, data } = await req.json();
    if (!filename || !data) return NextResponse.json({ ok: false, error: "missing" }, { status: 400 });
    if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) return NextResponse.json({ ok: false, error: 'invalid filename' }, { status: 400 });
    const matches = String(data).match(/^data:(image\/\w+);base64,(.*)$/);
    const base64 = matches ? matches[2] : String(data);
    const buffer = Buffer.from(base64, "base64");
    if (buffer.length > 5_000_000) return NextResponse.json({ ok: false, error: 'file too large' }, { status: 400 });
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    const filepath = path.join(UPLOAD_DIR, filename);
    await fs.writeFile(filepath, buffer);
    const url = `/uploads/${filename}`;
    return NextResponse.json({ ok: true, url });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
