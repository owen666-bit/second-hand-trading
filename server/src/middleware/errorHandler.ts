import { Request, Response, NextFunction } from 'express';
import { AppError } from '../types';

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ code: err.statusCode, message: err.message, data: null });
  }
  if (err.message?.includes('仅支持')) {
    return res.status(400).json({ code: 400, message: err.message, data: null });
  }
  console.error('Server Error:', err);
  return res.status(500).json({ code: 500, message: '服务器内部错误', data: null });
}
