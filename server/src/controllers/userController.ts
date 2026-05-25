import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { AuthRequest, AppError } from '../types';
import { success } from '../utils/response';
import * as userModel from '../models/userModel';
import * as addressModel from '../models/addressModel';
import { hashPassword, comparePassword } from '../utils/password';

export function getProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const user = userModel.findById(req.user!.userId);
    if (!user) throw new AppError('用户不存在', 404);
    return success(res, userModel.toSafeUser(user));
  } catch (err) {
    next(err);
  }
}

export function updateProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = z.object({
      phone: z.string().optional(),
      email: z.string().email().optional(),
      avatar: z.string().optional(),
    }).parse(req.body);
    userModel.updateUser(req.user!.userId, data);
    const user = userModel.findById(req.user!.userId)!;
    return success(res, userModel.toSafeUser(user), '更新成功');
  } catch (err) {
    next(err);
  }
}

export function changePassword(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { old_password, new_password } = z.object({
      old_password: z.string(),
      new_password: z.string().min(6).max(50),
    }).parse(req.body);

    const user = userModel.findById(req.user!.userId);
    if (!user) throw new AppError('用户不存在', 404);
    if (!comparePassword(old_password, user.password_hash)) {
      throw new AppError('原密码错误', 400);
    }
    userModel.updatePassword(req.user!.userId, hashPassword(new_password));
    return success(res, null, '密码修改成功');
  } catch (err) {
    next(err);
  }
}

// Address handlers
export function listAddresses(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const addresses = addressModel.getAddressesByUserId(req.user!.userId);
    return success(res, addresses);
  } catch (err) {
    next(err);
  }
}

export function createAddress(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = z.object({
      receiver_name: z.string().min(1),
      phone: z.string().min(1),
      province: z.string().min(1),
      city: z.string().min(1),
      district: z.string().min(1),
      detail: z.string().min(1),
      is_default: z.number().int().min(0).max(1).default(0),
    }).parse(req.body);
    const id = addressModel.createAddress({ ...data, user_id: req.user!.userId });
    return success(res, { id }, '地址添加成功', 201);
  } catch (err) {
    next(err);
  }
}

export function updateAddress(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id);
    const data = z.object({
      receiver_name: z.string().optional(),
      phone: z.string().optional(),
      province: z.string().optional(),
      city: z.string().optional(),
      district: z.string().optional(),
      detail: z.string().optional(),
      is_default: z.number().int().min(0).max(1).optional(),
    }).parse(req.body);
    addressModel.updateAddress(id, req.user!.userId, data);
    return success(res, null, '地址更新成功');
  } catch (err) {
    next(err);
  }
}

export function deleteAddress(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id);
    addressModel.deleteAddress(id, req.user!.userId);
    return success(res, null, '地址已删除');
  } catch (err) {
    next(err);
  }
}
