import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

import { requireEnv, requirePositiveNumberEnv } from "@/lib/env";

export function getUploadDir() {
  return path.resolve(/* turbopackIgnore: true */ requireEnv("UPLOAD_DIR"));
}

function getUploadSearchDirs() {
  const dirs = [
    getUploadDir(),
    path.join(/* turbopackIgnore: true */ process.cwd(), ".next", "standalone", "uploads"),
    path.resolve(/* turbopackIgnore: true */ process.cwd(), "..", "uploads"),
  ];

  return [...new Set(dirs.map((dir) => path.resolve(/* turbopackIgnore: true */ dir)))];
}

function resolveSafeUploadPath(uploadDir: string, filePath: string) {
  const resolvedUploadDir = path.resolve(/* turbopackIgnore: true */ uploadDir);
  const resolvedPath = path.resolve(/* turbopackIgnore: true */ resolvedUploadDir, filePath);

  if (
    resolvedPath !== resolvedUploadDir &&
    !resolvedPath.startsWith(resolvedUploadDir + path.sep)
  ) {
    throw new Error("Invalid path");
  }

  return resolvedPath;
}

export function getUploadPath(filePath: string) {
  return resolveSafeUploadPath(getUploadDir(), filePath);
}

export async function resolveExistingUploadPath(filePath: string) {
  for (const dir of getUploadSearchDirs()) {
    const candidatePath = resolveSafeUploadPath(dir, filePath);
    try {
      await fs.access(candidatePath);
      return candidatePath;
    } catch {
      // Try the next known upload location.
    }
  }

  throw new Error("File not found");
}

export async function ensureUploadDir(subDir: string) {
  const dir = path.join(/* turbopackIgnore: true */ getUploadDir(), subDir);
  await fs.mkdir(dir, { recursive: true });
  return dir;
}

export async function uploadFile(
  file: File,
  subDir: string,
  allowedTypes: string[],
  maxSize: number
): Promise<{ filePath: string; fileName: string }> {
  // Validate file type
  if (!allowedTypes.includes(file.type)) {
    throw new Error(`Invalid file type. Allowed: ${allowedTypes.join(", ")}`);
  }

  // Validate file size
  if (file.size > maxSize) {
    throw new Error(`File too large. Maximum size: ${maxSize / 1024 / 1024}MB`);
  }

  // Generate unique filename
  const ext = file.name.split(".").pop();
  const uniqueName = `${crypto.randomUUID()}.${ext}`;

  // Ensure upload directory exists
  const uploadDir = await ensureUploadDir(subDir);

  // Convert file to buffer and write
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const filePath = path.join(/* turbopackIgnore: true */ uploadDir, uniqueName);

  await fs.writeFile(filePath, buffer);

  // Return relative path for storage in database
  return {
    filePath: `${subDir}/${uniqueName}`,
    fileName: file.name,
  };
}

export async function deleteFile(filePath: string): Promise<void> {
  const fullPath = getUploadPath(filePath);
  try {
    await fs.unlink(fullPath);
  } catch (error) {
    console.error("Failed to delete file:", error);
  }
}

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
export const ALLOWED_ZIP_TYPES = ["application/zip", "application/x-zip-compressed"];

export function getMaxImageSize() {
  return requirePositiveNumberEnv("MAX_IMAGE_SIZE_MB") * 1024 * 1024;
}

export function getMaxProductFileSize() {
  return requirePositiveNumberEnv("MAX_PRODUCT_FILE_SIZE_MB") * 1024 * 1024;
}
