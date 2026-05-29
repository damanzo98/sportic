import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { getServerSecret } from '@/lib/config';

let Low: any, JSONFile: any;
try {
  // use lowdb (pure JS) when available
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const low = require('lowdb');
  Low = low.Low;
  JSONFile = low.JSONFile;
} catch (e) {
  Low = null;
  JSONFile = null;
}

const DATA_FILE = path.join(process.cwd(), "data", "athletes.json");

async function initDb() {
  if (!Low || !JSONFile) return null;
  const adapter = new JSONFile(DATA_FILE);
  const db = new Low(adapter);
  await db.read();
  if (!db.data) db.data = { athletes: [] };
  return db;
}

export async function GET() {
  try {
    const db = await initDb();
    if (db) {
      return NextResponse.json(db.data.athletes || []);
    }
    const data = await fs.readFile(DATA_FILE, "utf-8");
    return NextResponse.json(JSON.parse(data));
  } catch (e) {
    return NextResponse.json([], { status: 200 });
  }
}

export async function POST(req: Request) {
  try {
    const secret = await getServerSecret();
    const auth = req.headers.get('authorization') || '';
    let okAuth = false;
    if (auth.startsWith('Bearer ')) {
      const token = auth.slice(7);
      try {
        // dynamic import to avoid circular
        const { verify } = await import('@/lib/jwt');
        const p = await verify(token);
        if (p && p.username) okAuth = true;
      } catch (e) { okAuth = false; }
    }
    // fallback to legacy header
    if (!okAuth) {
      const key = (req.headers.get("x-sportric-secret") || "");
      if (key === secret) okAuth = true;
    }
    if (!okAuth) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });

    const body = await req.json();
    if (!Array.isArray(body)) return NextResponse.json({ ok: false, error: "invalid payload, expected array" }, { status: 400 });

    // basic shape validation
    const bad: string[] = [];
    const allowedStatus = new Set(["clinical", "attention", "optimal"]);
    body.forEach((it: any, idx: number) => {
      if (typeof it.id !== 'number') bad.push(`items[${idx}].id`);
      if (!it.name || typeof it.name !== 'string') bad.push(`items[${idx}].name`);
      if (typeof it.acwr !== 'number') bad.push(`items[${idx}].acwr`);
      if (!it.medical || typeof it.medical !== 'object') bad.push(`items[${idx}].medical`);
      else {
        const r = Number(it.medical.readiness);
        if (isNaN(r) || r < 0 || r > 100) bad.push(`items[${idx}].medical.readiness`);
      }
      if (!allowedStatus.has(it.status)) bad.push(`items[${idx}].status`);
    });
    if (bad.length) return NextResponse.json({ ok: false, error: 'validation failed', details: bad }, { status: 400 });

    const db = await initDb();
    if (db) {
      db.data.athletes = body;
      await db.write();
      return NextResponse.json({ ok: true });
    }
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(body, null, 2), "utf-8");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
