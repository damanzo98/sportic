import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.SPORTRIC_JWT_SECRET || 'dev-secret';

export async function GET() {
  const token = jwt.sign({ sub: 'coach-demo', role: 'coach' }, JWT_SECRET, { expiresIn: '7d' });
  return NextResponse.json({ token });
}
