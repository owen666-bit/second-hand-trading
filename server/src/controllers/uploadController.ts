import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { success } from '../utils/response';

export function uploadImage(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.file) {
      return res.status(400).json({ code: 400, message: '请选择文件', data: null });
    }
    const url = `/uploads/${req.file.filename}`;
    return success(res, { url }, '上传成功');
  } catch (err) {
    next(err);
  }
}
