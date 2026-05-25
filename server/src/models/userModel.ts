import db from '../config/database';

export interface UserRow {
  id: number;
  username: string;
  password_hash: string;
  email: string;
  phone: string;
  avatar: string;
  role: string;
  created_at: string;
  updated_at: string;
}

export function createUser(username: string, passwordHash: string, email: string, role: string) {
  const now = new Date().toISOString();
  const stmt = db.prepare(
    'INSERT INTO users (username, password_hash, email, role, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const result = stmt.run(username, passwordHash, email, role, now, now);
  return result.lastInsertRowid as number;
}

export function findByUsername(username: string): UserRow | undefined {
  return db.prepare('SELECT * FROM users WHERE username = ?').get(username) as UserRow | undefined;
}

export function countByEmail(email: string): number {
  const row = db.prepare('SELECT COUNT(*) as cnt FROM users WHERE email = ?').get(email) as { cnt: number };
  return row.cnt;
}

export function findById(id: number): UserRow | undefined {
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined;
}

export function updateUser(id: number, updates: Partial<Pick<UserRow, 'phone' | 'email' | 'avatar'>>) {
  const fields: string[] = [];
  const values: unknown[] = [];
  for (const [key, value] of Object.entries(updates)) {
    if (value !== undefined) {
      fields.push(`${key} = ?`);
      values.push(value);
    }
  }
  if (fields.length === 0) return;
  fields.push('updated_at = ?');
  values.push(new Date().toISOString());
  values.push(id);
  db.prepare(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`).run(...values);
}

export function updatePassword(id: number, newPasswordHash: string) {
  db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?').run(
    newPasswordHash,
    new Date().toISOString(),
    id
  );
}

export function toSafeUser(row: UserRow) {
  const { password_hash, ...safe } = row;
  return safe;
}
