import { randomUUID } from "crypto";
import { uploadPropertyImage, supabaseConfigured } from "./supabaseStorage";

const ALLOWED = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
const MAX_SIZE = 5 * 1024 * 1024;

// Uploads image files. Uses Supabase Storage when configured; otherwise embeds
// the image as a base64 data URL so it still renders on serverless hosts
// (e.g. Vercel) that have no writable filesystem.
export async function uploadImages(
  files: File[]
): Promise<{ urls: string[]; error?: string }> {
  const urls: string[] = [];
  for (const file of files) {
    if (!ALLOWED.includes(file.type)) {
      return { urls, error: `Unsupported file type: ${file.type || "unknown"}` };
    }
    if (file.size > MAX_SIZE) {
      return { urls, error: `File too large (max 5MB): ${file.name}` };
    }
    const buf = Buffer.from(await file.arrayBuffer());

    if (supabaseConfigured()) {
      const ext = (file.name.split(".").pop() || "jpg")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
      const name = `${randomUUID()}.${ext}`;
      try {
        const url = await uploadPropertyImage(file, name);
        if (url) {
          urls.push(url);
          continue;
        }
      } catch (e: any) {
        return { urls, error: e?.message || "Supabase upload failed" };
      }
    }

    // No external storage configured: embed as a data URL.
    urls.push(`data:${file.type};base64,${buf.toString("base64")}`);
  }
  return { urls };
}
