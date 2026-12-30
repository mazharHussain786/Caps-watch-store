import "server-only";

import { randomBytes } from "crypto";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import {
  deleteCloudinaryImage,
  isCloudinaryConfigured,
  isCloudinaryUrl,
  uploadImageToCloudinary,
} from "@/lib/cloudinary";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export function isUploadPath(src: string) {
  return src.startsWith("/uploads/");
}

export async function saveUploadedImages(files: File[]) {
  const saved: string[] = [];

  for (const file of files) {
    if (!(file instanceof File) || file.size === 0) continue;

    if (!ALLOWED_TYPES.has(file.type)) {
      throw new Error("Only JPG, PNG, WEBP, and GIF images are allowed.");
    }

    if (file.size > MAX_FILE_SIZE) {
      throw new Error("Each image must be 5MB or smaller.");
    }

    if (isCloudinaryConfigured()) {
      saved.push(await uploadImageToCloudinary(file));
      continue;
    }

    await mkdir(UPLOAD_DIR, { recursive: true });
    const extension = file.type.split("/")[1] === "jpeg" ? "jpg" : file.type.split("/")[1];
    const filename = `${Date.now()}-${randomBytes(6).toString("hex")}.${extension}`;
    await writeFile(
      path.join(UPLOAD_DIR, filename),
      Buffer.from(await file.arrayBuffer()),
    );
    saved.push(`/uploads/${filename}`);
  }

  return saved;
}

export async function deleteUploadedImages(paths: string[]) {
  await Promise.all(
    paths.map(async (src) => {
      if (isCloudinaryUrl(src)) {
        await deleteCloudinaryImage(src);
        return;
      }

      if (!isUploadPath(src)) return;

      const filename = path.basename(src);
      await unlink(path.join(UPLOAD_DIR, filename)).catch(() => undefined);
    }),
  );
}

export function filesFromForm(formData: FormData, field: string) {
  return formData
    .getAll(field)
    .filter((value): value is File => value instanceof File && value.size > 0);
}
