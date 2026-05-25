import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { AuthRequest, AppError } from '../types';
import { success } from '../utils/response';
import * as productModel from '../models/productModel';

const createProductSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().max(2000).default(''),
  price: z.number().positive(),
  original_price: z.number().positive().optional(),
  category_id: z.number().int().positive().optional(),
  condition: z.enum(['like_new', 'good', 'fair', 'used']),
  images: z.array(z.string()).default([]),
});

export function listProducts(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const {
      page = '1', pageSize = '12', keyword, category_id,
      sort = 'newest', condition, min_price, max_price,
    } = req.query;
    const result = productModel.searchProducts({
      page: parseInt(page as string) || 1,
      pageSize: Math.min(parseInt(pageSize as string) || 12, 50),
      keyword: keyword as string,
      category_id: category_id ? parseInt(category_id as string) : undefined,
      condition: condition as string,
      min_price: min_price ? parseFloat(min_price as string) : undefined,
      max_price: max_price ? parseFloat(max_price as string) : undefined,
      sort: sort as string,
    });
    return success(res, result);
  } catch (err) {
    next(err);
  }
}

export function getProduct(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id);
    const product = productModel.findProductById(id);
    if (!product) throw new AppError('商品不存在', 404);
    productModel.incrementViewCount(id);
    product.view_count += 1;
    // Parse images JSON
    const result = { ...product, images: JSON.parse(product.images) };
    return success(res, result);
  } catch (err) {
    next(err);
  }
}

export function createProductHandler(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = createProductSchema.parse(req.body);
    const productId = productModel.createProduct({
      ...data,
      seller_id: req.user!.userId,
      images: JSON.stringify(data.images),
    });
    const product = productModel.findProductById(productId);
    return success(res, product, '发布成功', 201);
  } catch (err) {
    next(err);
  }
}

export function updateProductHandler(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id);
    const existing = productModel.findProductById(id);
    if (!existing) throw new AppError('商品不存在', 404);
    if (existing.seller_id !== req.user!.userId) throw new AppError('无权操作', 403);

    const data = createProductSchema.partial().parse(req.body);
    const updates: Record<string, unknown> = { ...data };
    if (data.images) {
      updates.images = JSON.stringify(data.images);
    }
    productModel.updateProduct(id, updates);
    const product = productModel.findProductById(id);
    return success(res, product, '更新成功');
  } catch (err) {
    next(err);
  }
}

export function updateProductStatusHandler(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id);
    const { status } = z.object({ status: z.enum(['active', 'sold', 'delisted']) }).parse(req.body);
    const existing = productModel.findProductById(id);
    if (!existing) throw new AppError('商品不存在', 404);
    if (existing.seller_id !== req.user!.userId) throw new AppError('无权操作', 403);
    productModel.updateProductStatus(id, status);
    return success(res, null, '状态更新成功');
  } catch (err) {
    next(err);
  }
}

export function myProducts(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { page = '1', pageSize = '12' } = req.query;
    const result = productModel.findProductsBySellerId(
      req.user!.userId,
      parseInt(page as string) || 1,
      Math.min(parseInt(pageSize as string) || 12, 50)
    );
    return success(res, result);
  } catch (err) {
    next(err);
  }
}

export function hotProducts(_req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const products = productModel.getHotProducts(8);
    const result = products.map((p: any) => ({ ...p, images: JSON.parse(p.images) }));
    return success(res, result);
  } catch (err) {
    next(err);
  }
}

export function getCategories(_req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const categories = productModel.getCategories();
    return success(res, categories);
  } catch (err) {
    next(err);
  }
}
