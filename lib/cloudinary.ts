import "server-only";

import { v2 as cloudinary } from "cloudinary";

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim(),
  );
}

function cloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
    );
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  return cloudinary;
}

export function isCloudinaryUrl(src: string) {
  return src.includes("res.cloudinary.com/");
}

export function cloudinaryPublicId(src: string) {
  const match = src.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-zA-Z0-9]+$/);
  return match?.[1] ?? null;
}

export async function uploadImageToCloudinary(file: File) {
  const client = cloudinaryConfig();
  const buffer = Buffer.from(await file.arrayBuffer());

  const result = await client.uploader.upload(
    `data:${file.type};base64,${buffer.toString("base64")}`,
    {
      folder: "rida",
      resource_type: "image",
    },
  );

  return result.secure_url;
}

export async function deleteCloudinaryImage(src: string) {
  const publicId = cloudinaryPublicId(src);
  if (!publicId) return;

  const client = cloudinaryConfig();
  await client.uploader.destroy(publicId).catch(() => undefined);
}
