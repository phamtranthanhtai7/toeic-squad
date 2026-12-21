import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import crypto from "crypto";

export function isR2Configured(): boolean {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      process.env.R2_BUCKET_NAME &&
      process.env.R2_PUBLIC_URL
  );
}

function getR2Client(): S3Client {
  return new S3Client({
    region: "auto",
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
  });
}

const ALLOWED_EXTENSIONS = new Set([
  ".mp3",
  ".wav",
  ".m4a",
  ".ogg",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
]);

export function sanitizeMediaKey(
  folder: "audio" | "images",
  originalFilename: string
): string {
  const extMatch = originalFilename.toLowerCase().match(/\.[a-z0-9]+$/);
  const ext = extMatch && ALLOWED_EXTENSIONS.has(extMatch[0]) ? extMatch[0] : "";
  if (!ext) {
    throw new Error(
      "Unsupported file type. Allowed: mp3, wav, m4a, ogg, png, jpg, jpeg, webp."
    );
  }
  const baseName = originalFilename
    .replace(/\.[^/.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .slice(0, 40);
  const suffix = crypto.randomBytes(4).toString("hex");
  return `${folder}/${Date.now()}-${baseName || "media"}-${suffix}${ext}`;
}

export async function createR2PresignedUpload(params: {
  folder: "audio" | "images";
  filename: string;
  contentType: string;
}): Promise<{ uploadUrl: string; publicUrl: string; key: string }> {
  const key = sanitizeMediaKey(params.folder, params.filename);
  const client = getR2Client();
  const command = new PutObjectCommand({
    Bucket: process.env.R2_BUCKET_NAME!,
    Key: key,
    ContentType: params.contentType,
  });

  const uploadUrl = await getSignedUrl(client, command, { expiresIn: 600 });
  const basePublic = process.env.R2_PUBLIC_URL!.replace(/\/+$/, "");
  const publicUrl = `${basePublic}/${key}`;

  return { uploadUrl, publicUrl, key };
}
