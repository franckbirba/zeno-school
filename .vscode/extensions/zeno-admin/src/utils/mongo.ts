import { MongoClient, Db, Document } from 'mongodb';
import * as vscode from 'vscode';

let client: MongoClient | null = null;
let db: Db | null = null;

function getUri(): string {
  return vscode.workspace
    .getConfiguration('zenoAdmin')
    .get<string>('mongo.uri', 'mongodb://admin:admin_password@localhost:27018/epitech_school?authSource=admin');
}

function getMaxDocuments(): number {
  return vscode.workspace
    .getConfiguration('zenoAdmin')
    .get<number>('display.maxDocuments', 50);
}

/**
 * Connect to MongoDB. Reuses existing connection if alive.
 */
export async function connect(): Promise<Db> {
  if (db) {
    try {
      await client!.db('admin').command({ ping: 1 });
      return db;
    } catch {
      // Connection stale, reconnect
      client = null;
      db = null;
    }
  }

  const uri = getUri();
  client = new MongoClient(uri, {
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
export async function disconnect(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    db = null;
  }
}

/**
 * List all collections with document counts.
 */
export async function listCollections(): Promise<{ name: string; count: number }[]> {
  const database = await connect();
  const collections = await database.listCollections().toArray();
  const result: { name: string; count: number }[] = [];

  for (const col of collections) {
    try {
      const count = await database.collection(col.name).estimatedDocumentCount();
      result.push({ name: col.name, count });
    } catch {
      result.push({ name: col.name, count: 0 });
    }
  }

  return result.sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Get documents from a collection (limited by config).
 */
export async function getDocuments(collectionName: string): Promise<Document[]> {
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
export async function getDocumentById(collectionName: string, id: string): Promise<Document | null> {
  const database = await connect();
  const { ObjectId } = await import('mongodb');
  try {
    return await database.collection(collectionName).findOne({ _id: new ObjectId(id) });
  } catch {
    // Try as string ID
    return await database.collection(collectionName).findOne({ _id: id as any });
  }
}
