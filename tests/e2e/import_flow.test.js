const fs = require('fs');
const path = require('path');
const fetch = global.fetch || require('node-fetch');

const BASE = process.env.BASE_URL || 'http://localhost:3000';

async function run() {
  console.log('Starting E2E import flow test against', BASE);
  // 1. login
  const res = await fetch(BASE + '/api/auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'admin', password: 'password' }) });
  const j = await res.json();
  if (!j.ok) throw new Error('login failed');
  const token = j.token;
  console.log('Got token');

  // 2. upload a tiny image
  const img = fs.readFileSync(path.join(__dirname, 'fixtures', '1x1.png')).toString('base64');
  const upload = await fetch(BASE + '/api/upload', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token }, body: JSON.stringify({ filename: 'test-1x1.png', data: 'data:image/png;base64,'+img }) });
  const uj = await upload.json();
  if (!uj.ok) throw new Error('upload failed');
  console.log('Upload OK', uj.url);

  // 3. import athletes: prepare payload
  const athletes = [ { id: Date.now(), name: 'E2E Tester', age: 24, photo: uj.url, role: 'tester', status: 'optimal', acwr: 1.0, medical: { hrv: 60, readiness: 85 } } ];
  const backup = await fetch(BASE + '/api/athletes', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token }, body: JSON.stringify(athletes) });
  const bk = await backup.json();
  if (!bk.ok) throw new Error('backup failed');
  console.log('Backup OK');

  // 4. fetch back
  const get = await fetch(BASE + '/api/athletes');
  const got = await get.json();
  if (!Array.isArray(got)) throw new Error('get athletes failed');
  console.log('Fetched athletes count', got.length);
  console.log('E2E import flow OK');
}

run().catch(e=>{ console.error(e); process.exit(1); });
