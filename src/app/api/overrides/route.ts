import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import jwt from 'jsonwebtoken';

const DATA_PATH = path.join(process.cwd(), 'data', 'overrides.json');
const JWT_SECRET = process.env.SPORTRIC_JWT_SECRET || 'dev-secret';

type OverrideEntry = { id: string; playerId: string; author?: string; fields: Record<string, any>; createdAt: string };

function readStore(): OverrideEntry[] {
  try { if (!fs.existsSync(DATA_PATH)) return []; const raw = fs.readFileSync(DATA_PATH, 'utf-8'); return JSON.parse(raw || '[]'); } catch (e) { return []; }
}

function writeStore(data: OverrideEntry[]) { fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2), 'utf-8'); }

function unauthorized() { return NextResponse.json({ error: 'unauthorized' }, { status: 401 }); }

function verifyToken(req: NextRequest) {
  try {
    const auth = req.headers.get('authorization') || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : auth;
    if (!token) return null;
    return jwt.verify(token, JWT_SECRET);
  } catch (e) { return null; }
}

export async function GET() {
  const items = readStore();
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  // require auth for write
  const verified = verifyToken(req);
  if (!verified) return unauthorized();
  try {
    const body = await req.json(); const { playerId, fields, author } = body;
    if (!playerId || !fields) return NextResponse.json({ error: 'playerId and fields required' }, { status: 400 });
    const items = readStore();
    const entry: OverrideEntry = { id: `${Date.now()}-${Math.random().toString(36).slice(2,8)}`, playerId, author: author || 'coach', fields, createdAt: new Date().toISOString() };
    items.unshift(entry); writeStore(items);
    return NextResponse.json(entry, { status: 201 });
  } catch (e) { return NextResponse.json({ error: 'invalid json or server error' }, { status: 500 }); }
}

export async function PATCH(req: NextRequest) {
  const verified = verifyToken(req); if (!verified) return unauthorized();
  try {
    const body = await req.json(); const { id, fields } = body; if (!id || !fields) return NextResponse.json({ error: 'id and fields required' }, { status: 400 });
    const items = readStore(); const idx = items.findIndex(it => it.id === id); if (idx === -1) return NextResponse.json({ error: 'not found' }, { status: 404 });
    items[idx].fields = { ...items[idx].fields, ...fields }; writeStore(items);
    return NextResponse.json(items[idx]);
  } catch (e) { return NextResponse.json({ error: 'server error' }, { status: 500 }); }
}

export async function DELETE(req: NextRequest) {
  const verified = verifyToken(req); if (!verified) return unauthorized();
  try {
    const url = new URL(req.url);
    const id = url.searchParams.get('id'); if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
    const items = readStore(); const filtered = items.filter(it => it.id !== id); writeStore(filtered);
    return NextResponse.json({ ok: true });
  } catch (e) { return NextResponse.json({ error: 'server error' }, { status: 500 }); }
}
