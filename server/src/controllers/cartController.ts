import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { AuthRequest, AppError } from '../types';
import { success } from '../utils/response';
import * as cartModel from '../models/cartModel';
import * as productModel from '../models/productModel';

export function getCart(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const items = cartModel.getCartByUserId(req.user!.userId);
    // Parse images JSON for each item
    const result = items.map((item: any) => {
      let images;
      try { images = JSON.parse(item.images); } catch { images = []; }
      return { ...item, product_image: images[0] || null };
    });
    return success(res, result);
  } catch (err) {
    next(err);
  }
}

export function addToCart(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { product_id, quantity = 1 } = z.object({
      product_id: z.number().int().positive(),
      quantity: z.number().int().positive().default(1),
    }).parse(req.body);

    const product = productModel.findProductById(product_id);
    if (!product) throw new AppError('商品不存在', 404);
    if (product.status !== 'active') throw new AppError('商品已下架或售出', 400);
    if (product.seller_id === req.user!.userId) throw new AppError('不能购买自己的商品', 400);

    cartModel.addCartItem(req.user!.userId, product_id, quantity);
    const cartItems = cartModel.getCartByUserId(req.user!.userId);
    return success(res, cartItems, '已添加到购物车');
  } catch (err) {
    next(err);
  }
}

export function updateCartItem(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const cartId = parseInt(req.params.id);
    const { quantity } = z.object({ quantity: z.number().int().min(1) }).parse(req.body);
    cartModel.updateCartItemQuantity(cartId, quantity);
    return success(res, null, '更新成功');
  } catch (err) {
    next(err);
  }
}

export function removeCartItem(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const cartId = parseInt(req.params.id);
    cartModel.removeCartItem(cartId);
    return success(res, null, '已删除');
  } catch (err) {
    next(err);
  }
}

export function clearCart(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    cartModel.clearCart(req.user!.userId);
    return success(res, null, '购物车已清空');
  } catch (err) {
    next(err);
  }
}

export function getCartCount(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const count = cartModel.getCartCount(req.user!.userId);
    return success(res, { count });
  } catch (err) {
    next(err);
  }
}
