import db from '../config/database';

export interface AddressRow {
  id: number;
  user_id: number;
  receiver_name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detail: string;
  is_default: number;
  created_at: string;
}

export function getAddressesByUserId(userId: number) {
  return db.prepare('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC').all(userId);
}

export function createAddress(data: {
  user_id: number; receiver_name: string; phone: string;
  province: string; city: string; district: string; detail: string; is_default: number;
}) {
  const now = new Date().toISOString();
  if (data.is_default) {
    db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(data.user_id);
  }
  const stmt = db.prepare(
    `INSERT INTO addresses (user_id, receiver_name, phone, province, city, district, detail, is_default, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const result = stmt.run(data.user_id, data.receiver_name, data.phone, data.province, data.city, data.district, data.detail, data.is_default, now);
  return result.lastInsertRowid as number;
}

export function updateAddress(id: number, userId: number, data: Partial<AddressRow>) {
  const fields: string[] = [];
  const values: unknown[] = [];
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined && key !== 'id' && key !== 'user_id' && key !== 'created_at') {
      fields.push(`${key} = ?`);
      values.push(value);
    }
  }
  if (fields.length === 0) return;
  values.push(id);
  values.push(userId);
  db.prepare(`UPDATE addresses SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`).run(...values);
}

export function deleteAddress(id: number, userId: number) {
  db.prepare('DELETE FROM addresses WHERE id = ? AND user_id = ?').run(id, userId);
}
