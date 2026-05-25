import { Response } from 'express';

export function success(res: Response, data: unknown = null, message = 'success', code = 200) {
  return res.status(code).json({ code, message, data });
}

export function fail(res: Response, message = 'error', code = 400, data: unknown = null) {
  return res.status(code).json({ code, message, data });
}
