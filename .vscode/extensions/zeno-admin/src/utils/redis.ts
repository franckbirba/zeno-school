import Redis from 'ioredis';
import * as vscode from 'vscode';

let client: Redis | null = null;

function getConfig() {
  const config = vscode.workspace.getConfiguration('zenoAdmin');
  return {
    host: config.get<string>('redis.host', '127.0.0.1'),
    port: config.get<number>('redis.port', 6379),
    password: config.get<string>('redis.password', '') || undefined,
  };
}

/**
 * Get or create a Redis connection.
 */
export function getClient(): Redis {
  if (client && client.status === 'ready') {
    return client;
  }

  const { host, port, password } = getConfig();
  client = new Redis({
    host,
    port,
    password,
    connectTimeout: 5000,
    lazyConnect: true,
    maxRetriesPerRequest: 1,
  });

  return client;
}

/**
 * Disconnect from Redis.
 */
export async function disconnect(): Promise<void> {
  if (client) {
    client.disconnect();
    client = null;
  }
}

export interface RedisKeyInfo {
  key: string;
  type: string;
  ttl: number;
}

/**
 * Scan all keys (up to limit).
 */
export async function listKeys(pattern = '*', limit = 100): Promise<RedisKeyInfo[]> {
  const redis = getClient();
  await redis.connect().catch(() => {});

  const keys: string[] = [];
  let cursor = '0';

  do {
    const [nextCursor, batch] = await redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
    cursor = nextCursor;
    keys.push(...batch);
    if (keys.length >= limit) break;
  } while (cursor !== '0');

  const result: RedisKeyInfo[] = [];
  for (const key of keys.slice(0, limit)) {
    const [type, ttl] = await Promise.all([
      redis.type(key),
      redis.ttl(key),
    ]);
    result.push({ key, type, ttl });
  }

  return result.sort((a, b) => a.key.localeCompare(b.key));
}

/**
 * Get the value of a key based on its type.
 */
export async function getKeyValue(key: string): Promise<string> {
  const redis = getClient();
  const type = await redis.type(key);

  switch (type) {
    case 'string':
      return (await redis.get(key)) || '(nil)';
    case 'list':
      return JSON.stringify(await redis.lrange(key, 0, 49), null, 2);
    case 'set':
      return JSON.stringify(await redis.smembers(key), null, 2);
    case 'zset':
      return JSON.stringify(await redis.zrange(key, 0, 49, 'WITHSCORES'), null, 2);
    case 'hash':
      return JSON.stringify(await redis.hgetall(key), null, 2);
    default:
      return `(type: ${type})`;
  }
}

/**
 * Delete a Redis key.
 */
export async function deleteKey(key: string): Promise<void> {
  const redis = getClient();
  await redis.del(key);
}
