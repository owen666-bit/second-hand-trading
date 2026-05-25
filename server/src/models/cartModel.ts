import db from '../config/database';

export function getCartByUserId(userId: number) {
  return db.prepare(`
    SELECT c.id, c.quantity, c.created_at,
           p.id as product_id, p.title as product_title, p.price, p.images, p.status,
           u.username as seller_name
    FROM cart_items c
    JOIN products p ON c.product_id = p.id
    JOIN users u ON p.seller_id = u.id
    WHERE c.user_id = ?
    ORDER BY c.created_at DESC
  `).all(userId);
}

export function getCartItem(userId: number, productId: number) {
  return db.prepare('SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?').get(userId, productId) as { id: number; quantity: number } | undefined;
}

export function addCartItem(userId: number, productId: number, quantity: number) {
  const existing = getCartItem(userId, productId);
  if (existing) {
    db.prepare('UPDATE cart_items SET quantity = quantity + ? WHERE id = ?').run(quantity, existing.id);
    return existing.id;
  }
  const now = new Date().toISOString();
  const result = db.prepare(
    'INSERT INTO cart_items (user_id, product_id, quantity, created_at) VALUES (?, ?, ?, ?)'
  ).run(userId, productId, quantity, now);
  return result.lastInsertRowid as number;
}

export function updateCartItemQuantity(cartItemId: number, quantity: number) {
  db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(quantity, cartItemId);
}

export function removeCartItem(cartItemId: number) {
  db.prepare('DELETE FROM cart_items WHERE id = ?').run(cartItemId);
}

export function clearCart(userId: number) {
  db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(userId);
}

export function removeCartItemsByIds(userId: number, cartItemIds: number[]) {
  const placeholders = cartItemIds.map(() => '?').join(',');
  db.prepare(`DELETE FROM cart_items WHERE user_id = ? AND id IN (${placeholders})`).run(userId, ...cartItemIds);
}

export function getCartItemsByIds(userId: number, cartItemIds: number[]) {
  const placeholders = cartItemIds.map(() => '?').join(',');
  return db.prepare(`
    SELECT c.id as cart_item_id, c.quantity,
           p.id as product_id, p.title as product_title, p.price, p.images, p.seller_id, p.status
    FROM cart_items c
    JOIN products p ON c.product_id = p.id
    WHERE c.user_id = ? AND c.id IN (${placeholders})
  `).all(userId, ...cartItemIds);
}

export function getCartCount(userId: number): number {
  const row = db.prepare('SELECT COUNT(*) as cnt FROM cart_items WHERE user_id = ?').get(userId) as { cnt: number };
  return row.cnt;
}
