import path from 'path';

export const config = {
  PORT: process.env.PORT || 3001,
  JWT_SECRET: process.env.JWT_SECRET || 'second-hand-trading-jwt-secret-2024',
  JWT_EXPIRES_IN: '7d',
  DB_PATH: path.join(__dirname, '../../data/database.sqlite'),
  UPLOAD_DIR: path.join(__dirname, '../../uploads'),
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
};
