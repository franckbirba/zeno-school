import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

// Configuration MinIO (compatible S3)
function getMinioConfig() {
  return {
    endpoint: `http://${process.env.MINIO_ENDPOINT}:${process.env.MINIO_PORT}`,
    region: 'us-east-1', // MinIO region par défaut
    credentials: {
      accessKeyId: process.env.MINIO_ACCESS_KEY || 'minioadmin',
      secretAccessKey: process.env.MINIO_SECRET_KEY || 'minioadmin',
    },
    forcePathStyle: true, // Requis pour MinIO
  };
}

let s3Client;
let bucketName;

function getS3Client() {
  if (!s3Client) {
    s3Client = new S3Client(getMinioConfig());
    bucketName = process.env.MINIO_BUCKET_NAME || 'epitech-documents';
  }
  return s3Client;
}

/**
 * Upload un fichier vers MinIO
 * @param {Buffer} fileBuffer - Contenu du fichier
 * @param {string} key - Chemin/clé du fichier dans le bucket
 * @param {string} contentType - Type MIME du fichier
 * @param {string} bucket - Nom du bucket (optionnel)
 * @returns {Promise<string>} - URL du fichier uploadé
 */
export async function uploadToMinio(fileBuffer, key, contentType, bucket = null) {
  try {
    const client = getS3Client();
    const targetBucket = bucket || process.env.MINIO_BUCKET_NAME || 'epitech-documents';
    const command = new PutObjectCommand({
      Bucket: targetBucket,
      Key: key,
      Body: fileBuffer,
      ContentType: contentType,
    });

    await client.send(command);

    // URL publique du fichier (si le bucket est configuré en public)
    // Sinon utiliser getSignedUrl pour une URL temporaire
    const minioConfig = getMinioConfig();
    const url = `${minioConfig.endpoint}/${targetBucket}/${key}`;

    console.log(`[MinIO] File uploaded successfully: ${key} to bucket ${targetBucket}`);
    return url;

  } catch (error) {
    console.error('[MinIO] Upload error:', error);
    throw new Error(`Erreur lors de l'upload vers MinIO: ${error.message}`);
  }
}

/**
 * Génère une URL signée temporaire pour accéder à un fichier privé
 * @param {string} key - Chemin/clé du fichier dans le bucket
 * @param {number} expiresIn - Durée de validité en secondes (défaut: 1h)
 * @returns {Promise<string>} - URL signée
 */
export async function getPresignedUrl(key, expiresIn = 3600) {
  try {
    const client = getS3Client();
    const bucket = process.env.MINIO_BUCKET_NAME || 'epitech-documents';
    const command = new GetObjectCommand({
      Bucket: bucket,
      Key: key,
    });

    const url = await getSignedUrl(client, command, { expiresIn });
    return url;

  } catch (error) {
    console.error('[MinIO] Get signed URL error:', error);
    throw new Error(`Erreur lors de la génération de l'URL signée: ${error.message}`);
  }
}

/**
 * Télécharge un fichier depuis MinIO
 * @param {string} key - Chemin/clé du fichier dans le bucket
 * @param {string} bucket - Nom du bucket (optionnel)
 * @returns {Promise<Buffer>} - Contenu du fichier
 */
export async function downloadFromMinio(key, bucket = null) {
  try {
    const client = getS3Client();
    const targetBucket = bucket || process.env.MINIO_BUCKET_NAME || 'epitech-documents';
    const command = new GetObjectCommand({
      Bucket: targetBucket,
      Key: key,
    });

    const response = await client.send(command);

    // Convert stream to buffer
    const chunks = [];
    for await (const chunk of response.Body) {
      chunks.push(chunk);
    }
    const buffer = Buffer.concat(chunks);

    console.log(`[MinIO] File downloaded successfully: ${key} (${buffer.length} bytes)`);
    return buffer;

  } catch (error) {
    console.error('[MinIO] Download error:', error);
    throw new Error(`Erreur lors du téléchargement depuis MinIO: ${error.message}`);
  }
}

/**
 * Supprime un fichier de MinIO
 * @param {string} key - Chemin/clé du fichier à supprimer
 * @returns {Promise<void>}
 */
export async function deleteFromMinio(key) {
  try {
    const client = getS3Client();
    const bucket = process.env.MINIO_BUCKET_NAME || 'epitech-documents';
    const command = new DeleteObjectCommand({
      Bucket: bucket,
      Key: key,
    });

    await client.send(command);
    console.log(`[MinIO] File deleted successfully: ${key}`);

  } catch (error) {
    console.error('[MinIO] Delete error:', error);
    throw new Error(`Erreur lors de la suppression du fichier: ${error.message}`);
  }
}

/**
 * Crée un bucket s'il n'existe pas
 * @param {S3Client} client - Client S3
 * @param {string} bucketName - Nom du bucket à créer
 * @returns {Promise<boolean>}
 */
async function ensureBucketExists(client, bucketName) {
  const { CreateBucketCommand, HeadBucketCommand } = await import('@aws-sdk/client-s3');

  try {
    const headCommand = new HeadBucketCommand({ Bucket: bucketName });
    await client.send(headCommand);
    console.log(`[MinIO] Bucket '${bucketName}' already exists`);
    return true;
  } catch (error) {
    if (error.name === 'NotFound' || error.$metadata?.httpStatusCode === 404) {
      // Créer le bucket s'il n'existe pas
      const createCommand = new CreateBucketCommand({ Bucket: bucketName });
      await client.send(createCommand);
      console.log(`[MinIO] Bucket '${bucketName}' created successfully`);
      return true;
    } else {
      throw error;
    }
  }
}

/**
 * Vérifie la connexion à MinIO et crée les buckets nécessaires
 * Crée automatiquement les buckets au premier démarrage
 * @returns {Promise<boolean>}
 */
export async function initializeMinio() {
  try {
    const client = getS3Client();

    // Liste des buckets à créer automatiquement
    const requiredBuckets = [
      process.env.MINIO_BUCKET_NAME || 'epitech-documents',  // Documents généraux
      'epitech-templates',  // Templates PDF pour DocuSeal
    ];

    console.log('[MinIO] Initializing MinIO storage...');

    // Créer tous les buckets nécessaires
    for (const bucketName of requiredBuckets) {
      await ensureBucketExists(client, bucketName);
    }

    console.log('[MinIO] All buckets initialized successfully');
    return true;

  } catch (error) {
    console.error('[MinIO] Initialization error:', error);
    console.warn('[MinIO] MinIO may not be available. File uploads will fail.');
    return false;
  }
}

export { getS3Client as s3Client, bucketName };
