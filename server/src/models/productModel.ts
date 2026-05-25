import db from '../config/database';

export interface ProductRow {
  id: number;
  seller_id: number;
  title: string;
  description: string;
  price: number;
  original_price: number | null;
  category_id: number | null;
  condition: string;
  images: string;
  status: string;
  view_count: number;
  created_at: string;
  updated_at: string;
}

export interface ProductSearchParams {
  keyword?: string;
  category_id?: number;
  condition?: string;
  min_price?: number;
  max_price?: number;
  sort?: string;
  status?: string;
  seller_id?: number;
  page: number;
  pageSize: number;
}

export function createProduct(data: {
  seller_id: number; title: string; description: string; price: number;
  original_price?: number; category_id?: number; condition: string; images: string;
}) {
  const now = new Date().toISOString();
  const stmt = db.prepare(
    `INSERT INTO products (seller_id, title, description, price, original_price, category_id, condition, images, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const result = stmt.run(
    data.seller_id, data.title, data.description, data.price,
    data.original_price || null, data.category_id || null, data.condition, data.images, now, now
  );
  return result.lastInsertRowid as number;
}

export function findProductById(id: number) {
  return db.prepare(`
    SELECT p.*, u.username as seller_name, u.avatar as seller_avatar
    FROM products p JOIN users u ON p.seller_id = u.id
    WHERE p.id = ?
  `).get(id) as (ProductRow & { seller_name: string; seller_avatar: string }) | undefined;
}

export function incrementViewCount(id: number) {
  db.prepare('UPDATE products SET view_count = view_count + 1 WHERE id = ?').run(id);
}

export function updateProduct(id: number, data: {
  title?: string; description?: string; price?: number;
  original_price?: number; category_id?: number; condition?: string; images?: string;
}) {
  const fields: string[] = [];
  const values: unknown[] = [];
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      fields.push(`${key} = ?`);
      values.push(value);
    }
  }
  if (fields.length === 0) return;
  fields.push('updated_at = ?');
  values.push(new Date().toISOString());
  values.push(id);
  db.prepare(`UPDATE products SET ${fields.join(', ')} WHERE id = ?`).run(...values);
}

export function updateProductStatus(id: number, status: string) {
  db.prepare('UPDATE products SET status = ?, updated_at = ? WHERE id = ?').run(
    status, new Date().toISOString(), id
  );
}

export function searchProducts(params: ProductSearchParams) {
  const conditions: string[] = ["p.status = 'active'"];
  const values: unknown[] = [];

  // Exclude seller_id filter from the WHERE clause — it's used for "my products"
  if (params.keyword) {
    conditions.push('(p.title LIKE ? OR p.description LIKE ?)');
    values.push(`%${params.keyword}%`, `%${params.keyword}%`);
  }
  if (params.category_id) {
    conditions.push('p.category_id = ?');
    values.push(params.category_id);
  }
  if (params.condition) {
    conditions.push('p.condition = ?');
    values.push(params.condition);
  }
  if (params.min_price !== undefined) {
    conditions.push('p.price >= ?');
    values.push(params.min_price);
  }
  if (params.max_price !== undefined) {
    conditions.push('p.price <= ?');
    values.push(params.max_price);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  let orderClause = 'ORDER BY p.created_at DESC';
  if (params.sort === 'price_asc') orderClause = 'ORDER BY p.price ASC';
  else if (params.sort === 'price_desc') orderClause = 'ORDER BY p.price DESC';
  else if (params.sort === 'popular') orderClause = 'ORDER BY p.view_count DESC';

  const offset = (params.page - 1) * params.pageSize;

  const countSql = `SELECT COUNT(*) as total FROM products p ${whereClause}`;
  const { total } = db.prepare(countSql).get(...values) as { total: number };

  const dataSql = `
    SELECT p.*, u.username as seller_name, u.avatar as seller_avatar
    FROM products p JOIN users u ON p.seller_id = u.id
    ${whereClause} ${orderClause} LIMIT ? OFFSET ?
  `;
  const data = db.prepare(dataSql).all(...values, params.pageSize, offset);

  return { data, total };
}

export function findProductsBySellerId(sellerId: number, page: number, pageSize: number) {
  const offset = (page - 1) * pageSize;
  const { total } = db.prepare('SELECT COUNT(*) as total FROM products WHERE seller_id = ?').get(sellerId) as { total: number };
  const data = db.prepare(
    `SELECT p.*, u.username as seller_name FROM products p
     JOIN users u ON p.seller_id = u.id
     WHERE p.seller_id = ? ORDER BY p.created_at DESC LIMIT ? OFFSET ?`
  ).all(sellerId, pageSize, offset);
  return { data, total };
}

export function getHotProducts(limit = 8) {
  return db.prepare(`
    SELECT p.*, u.username as seller_name, u.avatar as seller_avatar
    FROM products p JOIN users u ON p.seller_id = u.id
    WHERE p.status = 'active'
    ORDER BY p.view_count DESC LIMIT ?
  `).all(limit);
}

export function getCategories() {
  return db.prepare('SELECT * FROM categories ORDER BY id').all();
}
