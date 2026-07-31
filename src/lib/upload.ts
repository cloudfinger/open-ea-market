import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

const DEFAULT_UPLOAD_DIR = path.join(process.cwd(), "uploads");

export function getUploadDir() {
  return process.env.UPLOAD_DIR
    ? path.resolve(process.env.UPLOAD_DIR)
    : DEFAULT_UPLOAD_DIR;
}

function getUploadSearchDirs() {
  const dirs = [
    getUploadDir(),
    path.join(process.cwd(), ".next", "standalone", "uploads"),
    path.resolve(process.cwd(), "..", "uploads"),
  ];

  return [...new Set(dirs.map((dir) => path.resolve(dir)))];
}

function resolveSafeUploadPath(uploadDir: string, filePath: string) {
  const resolvedUploadDir = path.resolve(uploadDir);
  const resolvedPath = path.resolve(resolvedUploadDir, filePath);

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
  const dir = path.join(getUploadDir(), subDir);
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
  const filePath = path.join(uploadDir, uniqueName);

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
export const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB
export const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB
