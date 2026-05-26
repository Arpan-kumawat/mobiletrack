import { v2 as cloudinary } from "cloudinary";
import { getEnv } from "@/lib/env";

function ensureConfig() {
  const env = getEnv();
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export { cloudinary };

export async function uploadToCloudinary(
  file: string,
  folder: string
): Promise<{ url: string; publicId: string }> {
  ensureConfig();
  const sanitizedFolder = folder.replace(/[^a-zA-Z0-9/_-]/g, "").slice(0, 120);

  const result = await cloudinary.uploader.upload(file, {
    folder: `mobiletrack/${sanitizedFolder}`,
    resource_type: "image",
  });
  return {
    url: result.secure_url,
    publicId: result.public_id,
  };
}

export async function deleteFromCloudinary(publicId: string): Promise<void> {
  ensureConfig();
  await cloudinary.uploader.destroy(publicId);
}
