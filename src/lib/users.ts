import fs from 'fs/promises';
import path from 'path';
import bcrypt from 'bcryptjs';
import { getServerSecret } from './config';

const USERS_FILE = path.join(process.cwd(), 'data', 'users.json');

async function readUsers(): Promise<any[]> {
  try {
    const txt = await fs.readFile(USERS_FILE, 'utf-8');
    const arr = JSON.parse(txt);
    if (Array.isArray(arr)) return arr;
  } catch (e) {
    // ignore
  }
  // ensure admin exists
  const adminHash = bcrypt.hashSync('password', 10);
  const admin = { username: 'admin', passwordHash: adminHash, role: 'admin' };
  await fs.mkdir(path.dirname(USERS_FILE), { recursive: true });
  await fs.writeFile(USERS_FILE, JSON.stringify([admin], null, 2), 'utf-8');
  return [admin];
}

async function writeUsers(users: any[]) {
  await fs.mkdir(path.dirname(USERS_FILE), { recursive: true });
  await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');
}

export async function findUser(username: string) {
  const users = await readUsers();
  return users.find(u => u.username === username) || null;
}

export async function addUser(username: string, password: string, role = 'user') {
  const users = await readUsers();
  if (users.find(u => u.username === username)) throw new Error('exists');
  const hash = bcrypt.hashSync(password, 10);
  const user = { username, passwordHash: hash, role };
  users.push(user);
  await writeUsers(users);
  return user;
}

export async function verifyPassword(username: string, password: string) {
  const u = await findUser(username);
  if (!u) return false;
  return bcrypt.compareSync(password, u.passwordHash);
}

export async function setPassword(username: string, newPassword: string) {
  const users = await readUsers();
  const i = users.findIndex(u => u.username === username);
  if (i === -1) throw new Error('not_found');
  users[i].passwordHash = bcrypt.hashSync(newPassword, 10);
  await writeUsers(users);
  return true;
}

export async function listUsers() { return await readUsers(); }

export async function deleteUser(username: string) {
  const users = await readUsers();
  const i = users.findIndex(u => u.username === username);
  if (i === -1) throw new Error('not_found');
  users.splice(i, 1);
  await writeUsers(users);
  return true;
}

export async function updateRole(username: string, role: string) {
  const users = await readUsers();
  const i = users.findIndex(u => u.username === username);
  if (i === -1) throw new Error('not_found');
  users[i].role = role;
  await writeUsers(users);
  return true;
}
