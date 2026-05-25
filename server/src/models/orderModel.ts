import db from '../config/database';

export function createOrder(data: {
  order_no: string; buyer_id: number; seller_id: number; product_id: number;
  product_title: string; product_image: string; quantity: number;
  unit_price: number; total_amount: number; shipping_address: string; buyer_note: string;
}) {
  const now = new Date().toISOString();
  const stmt = db.prepare(
    `INSERT INTO orders (order_no, buyer_id, seller_id, product_id, product_title, product_image, quantity, unit_price, total_amount, shipping_address, buyer_note, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const result = stmt.run(
    data.order_no, data.buyer_id, data.seller_id, data.product_id,
    data.product_title, data.product_image, data.quantity, data.unit_price,
    data.total_amount, data.shipping_address, data.buyer_note, now, now
  );
  return result.lastInsertRowid as number;
}

export function getOrderById(orderId: number) {
  return db.prepare(`
    SELECT o.*, b.username as buyer_name, s.username as seller_name
    FROM orders o
    JOIN users b ON o.buyer_id = b.id
    JOIN users s ON o.seller_id = s.id
    WHERE o.id = ?
  `).get(orderId);
}

export function getOrdersByBuyerId(buyerId: number, status?: string, page = 1, pageSize = 10) {
  const conditions = ['o.buyer_id = ?'];
  const values: unknown[] = [buyerId];
  if (status) { conditions.push('o.status = ?'); values.push(status); }
  const whereClause = `WHERE ${conditions.join(' AND ')}`;
  const offset = (page - 1) * pageSize;
  const { total } = db.prepare(`SELECT COUNT(*) as total FROM orders o ${whereClause}`).get(...values) as { total: number };
  const data = db.prepare(
    `SELECT o.*, s.username as seller_name FROM orders o JOIN users s ON o.seller_id = s.id ${whereClause} ORDER BY o.created_at DESC LIMIT ? OFFSET ?`
  ).all(...values, pageSize, offset);
  return { data, total };
}

export function getOrdersBySellerId(sellerId: number, status?: string, page = 1, pageSize = 10) {
  const conditions = ['o.seller_id = ?'];
  const values: unknown[] = [sellerId];
  if (status) { conditions.push('o.status = ?'); values.push(status); }
  const whereClause = `WHERE ${conditions.join(' AND ')}`;
  const offset = (page - 1) * pageSize;
  const { total } = db.prepare(`SELECT COUNT(*) as total FROM orders o ${whereClause}`).get(...values) as { total: number };
  const data = db.prepare(
    `SELECT o.*, b.username as buyer_name FROM orders o JOIN users b ON o.buyer_id = b.id ${whereClause} ORDER BY o.created_at DESC LIMIT ? OFFSET ?`
  ).all(...values, pageSize, offset);
  return { data, total };
}

export function updateOrderStatus(orderId: number, status: string) {
  db.prepare('UPDATE orders SET status = ?, updated_at = ? WHERE id = ?').run(
    status, new Date().toISOString(), orderId
  );
}

const validTransitions: Record<string, string[]> = {
  'pending_payment': ['paid', 'cancelled'],
  'paid': ['shipped', 'cancelled'],
  'shipped': ['completed'],
};

export function isValidStatusTransition(currentStatus: string, newStatus: string): boolean {
  const allowed = validTransitions[currentStatus];
  return allowed ? allowed.includes(newStatus) : false;
}

export function generateOrderNo(): string {
  const now = new Date();
  const date = now.toISOString().replace(/[-:T]/g, '').slice(0, 14);
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  return date + rand;
}
