import { createUser, findByUsername, countByEmail, findById, toSafeUser } from '../models/userModel';
import { hashPassword, comparePassword } from '../utils/password';
import { signToken } from '../utils/jwt';
import { AppError } from '../types';

export function register(data: { username: string; password: string; email: string; role: string }) {
  if (findByUsername(data.username)) {
    throw new AppError('用户名已被注册', 400);
  }
  if (countByEmail(data.email) >= 5) {
    throw new AppError('该邮箱已注册5个账号，无法继续注册', 400);
  }
  const passwordHash = hashPassword(data.password);
  const userId = createUser(data.username, passwordHash, data.email, data.role);
  const user = findById(userId)!;
  const token = signToken({ userId: user.id, username: user.username, role: user.role });
  return { token, user: toSafeUser(user) };
}

export function login(username: string, password: string) {
  const user = findByUsername(username);
  if (!user || !comparePassword(password, user.password_hash)) {
    throw new AppError('用户名或密码错误', 401);
  }
  const token = signToken({ userId: user.id, username: user.username, role: user.role });
  return { token, user: toSafeUser(user) };
}

export function getMe(userId: number) {
  const user = findById(userId);
  if (!user) throw new AppError('用户不存在', 404);
  return toSafeUser(user);
}
