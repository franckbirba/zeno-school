"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getClient = getClient;
exports.disconnect = disconnect;
exports.listKeys = listKeys;
exports.getKeyValue = getKeyValue;
exports.deleteKey = deleteKey;
const ioredis_1 = __importDefault(require("ioredis"));
const vscode = __importStar(require("vscode"));
let client = null;
function getConfig() {
    const config = vscode.workspace.getConfiguration('zenoAdmin');
    return {
        host: config.get('redis.host', '127.0.0.1'),
        port: config.get('redis.port', 6379),
        password: config.get('redis.password', '') || undefined,
    };
}
/**
 * Get or create a Redis connection.
 */
function getClient() {
    if (client && client.status === 'ready') {
        return client;
    }
    const { host, port, password } = getConfig();
    client = new ioredis_1.default({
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
async function disconnect() {
    if (client) {
        client.disconnect();
        client = null;
    }
}
/**
 * Scan all keys (up to limit).
 */
async function listKeys(pattern = '*', limit = 100) {
    const redis = getClient();
    await redis.connect().catch(() => { });
    const keys = [];
    let cursor = '0';
    do {
        const [nextCursor, batch] = await redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
        cursor = nextCursor;
        keys.push(...batch);
        if (keys.length >= limit)
            break;
    } while (cursor !== '0');
    const result = [];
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
async function getKeyValue(key) {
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
async function deleteKey(key) {
    const redis = getClient();
    await redis.del(key);
}
//# sourceMappingURL=redis.js.map