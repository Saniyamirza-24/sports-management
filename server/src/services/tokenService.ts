import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { env } from '../env';
import { prisma } from '../prisma';

export function signAccessToken(userId: string, role: string): string {
  return jwt.sign({ id: userId, role }, env.ACCESS_TOKEN_SECRET, { expiresIn: '15m' });
}

export function signRefreshToken(userId: string): string {
  return jwt.sign({ id: userId }, env.REFRESH_TOKEN_SECRET, { expiresIn: '7d' });
}

export function verifyRefreshToken(token: string): { id: string } {
  return jwt.verify(token, env.REFRESH_TOKEN_SECRET) as { id: string };
}

export async function storeRefreshToken(userId: string, token: string): Promise<void> {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await prisma.refreshToken.create({ data: { token, userId, expiresAt } });
}

export async function revokeRefreshToken(token: string): Promise<void> {
  await prisma.refreshToken.deleteMany({ where: { token } });
}

export async function revokeAllUserTokens(userId: string): Promise<void> {
  await prisma.refreshToken.deleteMany({ where: { userId } });
}

export async function isRefreshTokenValid(token: string): Promise<boolean> {
  const stored = await prisma.refreshToken.findUnique({ where: { token } });
  return !!stored && stored.expiresAt > new Date();
}

export function generateSecureToken(): string {
  return crypto.randomBytes(32).toString('hex');
}
