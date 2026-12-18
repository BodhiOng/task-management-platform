import dotenv from 'dotenv';
import path from 'node:path';

const backendRoot = path.resolve(import.meta.dirname, '../..');
const environment = process.env.NODE_ENV ?? 'development';

// Prefer the environment-specific file, then fall back to .env.
dotenv.config({ path: path.join(backendRoot, `.env.${environment}`) });
dotenv.config({ path: path.join(backendRoot, '.env') });

export const env = {
  nodeEnv: process.env.NODE_ENV ?? environment,
  port: Number(process.env.PORT ?? 3001),
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET ?? 'development-only-secret',
  frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:3000',
};
