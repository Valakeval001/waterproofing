import "server-only";
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import { env, features } from "@/lib/env";

let configured = false;
function client() {
  if (!features.cloudinary) throw new Error("Cloudinary is not configured");
  if (!configured) {
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    configured = true;
  }
  return cloudinary;
}

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

/** Checks the file's magic bytes rather than trusting the client-sent MIME type. */
export function sniffImageType(bytes: Uint8Array): (typeof ALLOWED_IMAGE_TYPES)[number] | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  if (ascii(4, 8) === "ftyp" && ["avif", "avis"].includes(ascii(8, 12))) return "image/avif";
  return null;
}

export async function uploadImage(buffer: Buffer, folder: string): Promise<UploadApiResponse> {
  const c = client();
  return new Promise((resolve, reject) => {
    const stream = c.uploader.upload_stream(
      {
        folder: `${env.CLOUDINARY_FOLDER}/${folder}`,
        resource_type: "image",
        // Cap stored originals at 2560px and strip metadata (incl. GPS) for privacy & size.
        transformation: [{ width: 2560, height: 2560, crop: "limit", quality: "auto:good", flags: "strip_profile" }],
        unique_filename: true,
        overwrite: false,
      },
      (error, result) => (error || !result ? reject(error ?? new Error("Upload failed")) : resolve(result)),
    );
    stream.end(buffer);
  });
}

export async function deleteImage(publicId: string) {
  await client().uploader.destroy(publicId, { resource_type: "image", invalidate: true });
}
