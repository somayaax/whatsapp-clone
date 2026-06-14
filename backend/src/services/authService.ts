import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { Response } from "express";
import { config, isProduction } from "../config/index.js";
import { getRedis } from "../config/redis.js";

export const ACCESS_COOKIE = "accessToken";
export const REFRESH_COOKIE = "refreshToken";

const BCRYPT_ROUNDS = 10;

export interface SessionTokens {
  accessToken: string;
  refreshToken: string;
  jti: string;
}

export interface TokenPayload {
  sub: string;
  jti: string;
}

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/** Parse durations like "15m", "7d", "30s", "12h" into seconds. */
export function parseDurationSeconds(value: string): number {
  const match = /^(\d+)([smhd])$/.exec(value.trim());
  if (!match) {
    const asNumber = Number(value);
    return Number.isFinite(asNumber) ? asNumber : 0;
  }
  const amount = Number(match[1]);
  const unit = match[2];
  const multipliers: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86400 };
  return amount * multipliers[unit];
}

function sessionKey(userId: string, jti: string): string {
  return `session:${userId}:${jti}`;
}

/** Issue access + refresh tokens and allowlist the session jti in Redis. */
export async function createSession(userId: string): Promise<SessionTokens> {
  const jti = randomUUID();

  const accessToken = jwt.sign({ jti }, config.jwtSecret, {
    subject: userId,
    expiresIn: config.jwtAccessExpiry,
  } as jwt.SignOptions);

  const refreshToken = jwt.sign({ jti, type: "refresh" }, config.jwtSecret, {
    subject: userId,
    expiresIn: config.jwtRefreshExpiry,
  } as jwt.SignOptions);

  const ttl = parseDurationSeconds(config.jwtRefreshExpiry);
  await getRedis().set(sessionKey(userId, jti), "1", "EX", ttl);

  return { accessToken, refreshToken, jti };
}

/** Verify a JWT and confirm its jti is still allowlisted (not logged out). */
export async function verifyAccessToken(token: string): Promise<TokenPayload | null> {
  try {
    const decoded = jwt.verify(token, config.jwtSecret) as jwt.JwtPayload;
    const userId = decoded.sub;
    const jti = decoded.jti;
    if (typeof userId !== "string" || typeof jti !== "string") {
      return null;
    }
    const exists = await getRedis().exists(sessionKey(userId, jti));
    if (!exists) {
      return null;
    }
    return { sub: userId, jti };
  } catch {
    return null;
  }
}

export async function destroySession(userId: string, jti: string): Promise<void> {
  await getRedis().del(sessionKey(userId, jti));
}

export function setAuthCookies(res: Response, tokens: SessionTokens): void {
  const base = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isProduction,
    path: "/",
  };
  res.cookie(ACCESS_COOKIE, tokens.accessToken, {
    ...base,
    maxAge: parseDurationSeconds(config.jwtAccessExpiry) * 1000,
  });
  res.cookie(REFRESH_COOKIE, tokens.refreshToken, {
    ...base,
    maxAge: parseDurationSeconds(config.jwtRefreshExpiry) * 1000,
  });
}

export function clearAuthCookies(res: Response): void {
  res.clearCookie(ACCESS_COOKIE, { path: "/" });
  res.clearCookie(REFRESH_COOKIE, { path: "/" });
}
