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
Object.defineProperty(exports, "__esModule", { value: true });
exports.connect = connect;
exports.disconnect = disconnect;
exports.listCollections = listCollections;
exports.getDocuments = getDocuments;
exports.getDocumentById = getDocumentById;
const mongodb_1 = require("mongodb");
const vscode = __importStar(require("vscode"));
let client = null;
let db = null;
function getUri() {
    return vscode.workspace
        .getConfiguration('zenoAdmin')
        .get('mongo.uri', 'mongodb://admin:admin_password@localhost:27018/epitech_school?authSource=admin');
}
function getMaxDocuments() {
    return vscode.workspace
        .getConfiguration('zenoAdmin')
        .get('display.maxDocuments', 50);
}
/**
 * Connect to MongoDB. Reuses existing connection if alive.
 */
async function connect() {
    if (db) {
        try {
            await client.db('admin').command({ ping: 1 });
            return db;
        }
        catch {
            // Connection stale, reconnect
            client = null;
            db = null;
        }
    }
    const uri = getUri();
    client = new mongodb_1.MongoClient(uri, {
        connectTimeoutMS: 5000,
        serverSelectionTimeoutMS: 5000,
    });
    await client.connect();
    // Extract database name from URI or default
    const dbName = new URL(uri.replace('mongodb://', 'http://')).pathname.slice(1) || 'epitech_school';
    db = client.db(dbName);
    return db;
}
/**
 * Disconnect from MongoDB.
 */
async function disconnect() {
    if (client) {
        await client.close();
        client = null;
        db = null;
    }
}
/**
 * List all collections with document counts.
 */
async function listCollections() {
    const database = await connect();
    const collections = await database.listCollections().toArray();
    const result = [];
    for (const col of collections) {
        try {
            const count = await database.collection(col.name).estimatedDocumentCount();
            result.push({ name: col.name, count });
        }
        catch {
            result.push({ name: col.name, count: 0 });
        }
    }
    return result.sort((a, b) => a.name.localeCompare(b.name));
}
/**
 * Get documents from a collection (limited by config).
 */
async function getDocuments(collectionName) {
    const database = await connect();
    const limit = getMaxDocuments();
    return database
        .collection(collectionName)
        .find({})
        .sort({ _id: -1 })
        .limit(limit)
        .toArray();
}
/**
 * Get a single document by ID.
 */
async function getDocumentById(collectionName, id) {
    const database = await connect();
    const { ObjectId } = await Promise.resolve().then(() => __importStar(require('mongodb')));
    try {
        return await database.collection(collectionName).findOne({ _id: new ObjectId(id) });
    }
    catch {
        // Try as string ID
        return await database.collection(collectionName).findOne({ _id: id });
    }
}
//# sourceMappingURL=mongo.js.map