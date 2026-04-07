/**
 * JWT Token Blacklist — backed by Redis (with in-memory fallback).
 *
 * On logout, the token's JTI (or full token hash) is added with a TTL
 * matching the token's remaining lifetime. authenticateToken checks
 * the blacklist before accepting a token.
 */
import crypto from 'crypto';

const REDIS_CONFIG = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD || undefined,
};

const PREFIX = 'bl:'; // blacklist prefix

let redis = null;
let initAttempted = false;

// In-memory fallback (for dev / no-Redis)
const memBlacklist = new Map();

async function getRedis() {
  if (redis) return redis;
  if (initAttempted) return null;
  initAttempted = true;
  try {
    const { default: IORedis } = await import('ioredis');
    const conn = new IORedis({ ...REDIS_CONFIG, lazyConnect: true, connectTimeout: 3000 });
    await conn.connect();
    redis = conn;
    return redis;
  } catch {
    console.warn('[TokenBlacklist] Redis not available — using in-memory fallback');
    return null;
  }
}

function tokenHash(token) {
  return crypto.createHash('sha256').update(token).digest('hex').slice(0, 32);
}

/**
 * Blacklist a token until it expires.
 * @param {string} token - Raw JWT string
 * @param {number} expiresAt - Unix timestamp (seconds) when the JWT expires
 */
export async function blacklistToken(token, expiresAt) {
  const hash = tokenHash(token);
  const ttl = Math.max(expiresAt - Math.floor(Date.now() / 1000), 1);

  const r = await getRedis();
  if (r) {
    await r.setex(PREFIX + hash, ttl, '1');
  } else {
    memBlacklist.set(hash, Date.now() + ttl * 1000);
    // Periodic cleanup
    if (memBlacklist.size > 1000) {
      const now = Date.now();
      for (const [k, exp] of memBlacklist) {
        if (exp < now) memBlacklist.delete(k);
      }
    }
  }
}

/**
 * Check if a token has been blacklisted.
 * @param {string} token - Raw JWT string
 * @returns {Promise<boolean>}
 */
export async function isTokenBlacklisted(token) {
  const hash = tokenHash(token);

  const r = await getRedis();
  if (r) {
    return (await r.exists(PREFIX + hash)) === 1;
  }
  const exp = memBlacklist.get(hash);
  if (!exp) return false;
  if (exp < Date.now()) {
    memBlacklist.delete(hash);
    return false;
  }
  return true;
}
