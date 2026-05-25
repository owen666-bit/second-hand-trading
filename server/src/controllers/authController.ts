import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { register, login, getMe } from '../services/authService';
import { success } from '../utils/response';
import { AuthRequest } from '../types';

const registerSchema = z.object({
  username: z.string().min(3).max(20),
  password: z.string().min(6).max(50),
  email: z.string().email(),
  role: z.enum(['buyer', 'seller']),
});

const loginSchema = z.object({
  username: z.string(),
  password: z.string(),
});

export function registerHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = registerSchema.parse(req.body);
    const result = register(data);
    return success(res, result, '注册成功', 201);
  } catch (err) {
    next(err);
  }
}

export function loginHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = loginSchema.parse(req.body);
    const result = login(data.username, data.password);
    return success(res, result, '登录成功');
  } catch (err) {
    next(err);
  }
}

export function meHandler(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const user = getMe(req.user!.userId);
    return success(res, user);
  } catch (err) {
    next(err);
  }
}
