import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { AuthRequest, AppError } from '../types';
import { success } from '../utils/response';
import * as orderModel from '../models/orderModel';
import * as cartModel from '../models/cartModel';
import * as productModel from '../models/productModel';
import * as addressModel from '../models/addressModel';

export function createOrder(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { address_id, buyer_note = '', cart_item_ids } = z.object({
      address_id: z.number().int().positive(),
      buyer_note: z.string().optional().default(''),
      cart_item_ids: z.array(z.number().int().positive()).optional(),
    }).parse(req.body);

    const address = addressModel.getAddressesByUserId(req.user!.userId)
      .find((a: any) => a.id === address_id);
    if (!address) throw new AppError('收货地址不存在', 404);

    const addressStr = `${(address as any).receiver_name}, ${(address as any).phone}, ${(address as any).province}${(address as any).city}${(address as any).district} ${(address as any).detail}`;

    // Get cart items to purchase
    let cartItems;
    if (cart_item_ids && cart_item_ids.length > 0) {
      cartItems = cartModel.getCartItemsByIds(req.user!.userId, cart_item_ids);
    } else {
      cartItems = cartModel.getCartByUserId(req.user!.userId);
    }

    if (!cartItems || cartItems.length === 0) {
      throw new AppError('购物车为空', 400);
    }

    const orders: number[] = [];
    for (const item of cartItems as any[]) {
      if (item.status !== 'active') continue; // Skip sold/delisted items
      if (item.seller_id === req.user!.userId) continue; // Skip own products

      const orderNo = orderModel.generateOrderNo();
      let firstImage = null;
      try { const imgs = JSON.parse(item.images); firstImage = imgs[0] || null; } catch { /* ignore */ }

      const orderId = orderModel.createOrder({
        order_no: orderNo,
        buyer_id: req.user!.userId,
        seller_id: item.seller_id,
        product_id: item.product_id,
        product_title: item.product_title,
        product_image: firstImage || '',
        quantity: item.quantity,
        unit_price: item.price,
        total_amount: item.price * item.quantity,
        shipping_address: addressStr,
        buyer_note,
      });
      orders.push(orderId);
      productModel.updateProductStatus(item.product_id, 'sold');
    }

    // Clear purchased cart items
    if (cart_item_ids && cart_item_ids.length > 0) {
      cartModel.removeCartItemsByIds(req.user!.userId, cart_item_ids);
    } else {
      cartModel.clearCart(req.user!.userId);
    }

    return success(res, { order_ids: orders }, '下单成功', 201);
  } catch (err) {
    next(err);
  }
}

export function listOrders(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { role = 'buyer', status, page = '1', pageSize = '10' } = req.query;
    let result;
    if (role === 'seller') {
      result = orderModel.getOrdersBySellerId(
        req.user!.userId, status as string,
        parseInt(page as string) || 1, parseInt(pageSize as string) || 10
      );
    } else {
      result = orderModel.getOrdersByBuyerId(
        req.user!.userId, status as string,
        parseInt(page as string) || 1, parseInt(pageSize as string) || 10
      );
    }
    return success(res, result);
  } catch (err) {
    next(err);
  }
}

export function getOrder(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id);
    const order = orderModel.getOrderById(id);
    if (!order) throw new AppError('订单不存在', 404);
    const { buyer_id, seller_id } = order as any;
    if (req.user!.userId !== buyer_id && req.user!.userId !== seller_id) {
      throw new AppError('无权查看此订单', 403);
    }
    return success(res, order);
  } catch (err) {
    next(err);
  }
}

export function updateOrderStatusHandler(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id);
    const { status } = z.object({ status: z.string() }).parse(req.body);

    const order = orderModel.getOrderById(id) as any;
    if (!order) throw new AppError('订单不存在', 404);

    // Only seller can ship; buyer can confirm receipt and pay
    if (status === 'shipped' && req.user!.userId !== order.seller_id) {
      throw new AppError('仅卖家可发货', 403);
    }
    if (status === 'paid' && req.user!.userId !== order.buyer_id) {
      throw new AppError('仅买家可确认付款', 403);
    }
    if (status === 'completed' && req.user!.userId !== order.buyer_id) {
      throw new AppError('仅买家可确认收货', 403);
    }

    if (!orderModel.isValidStatusTransition(order.status, status)) {
      throw new AppError('无效的状态变更', 400);
    }

    orderModel.updateOrderStatus(id, status);
    return success(res, null, '状态更新成功');
  } catch (err) {
    next(err);
  }
}

export function cancelOrder(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id);
    const order = orderModel.getOrderById(id) as any;
    if (!order) throw new AppError('订单不存在', 404);
    if (req.user!.userId !== order.buyer_id) throw new AppError('仅买家可取消订单', 403);
    if (!['pending_payment', 'paid'].includes(order.status)) {
      throw new AppError('当前状态不可取消', 400);
    }
    orderModel.updateOrderStatus(id, 'cancelled');
    // Re-activate the product
    productModel.updateProductStatus(order.product_id, 'active');
    return success(res, null, '订单已取消');
  } catch (err) {
    next(err);
  }
}
