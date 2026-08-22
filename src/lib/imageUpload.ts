import { randomUUID } from "crypto";
import { uploadPropertyImage, supabaseConfigured } from "./supabaseStorage";

const ALLOWED = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
const ALLOWED_PDF = ["application/pdf"];
const MAX_SIZE = 5 * 1024 * 1024;
// If Supabase is configured but unreachable/slow, don't hang the request
// forever — give up after this and fall back to an embedded data URL.
const UPLOAD_TIMEOUT_MS = 8000;

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error("Upload timed out")), ms)
    ),
  ]);
}

// Uploads image files. Uses Supabase Storage when configured; otherwise (or when
// the Supabase upload fails/times out) embeds the image as a base64 data URL so
// the upload still succeeds on hosts with no external storage.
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

    let stored = false;
    if (supabaseConfigured()) {
      const ext = (file.name.split(".").pop() || "jpg")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
      const name = `${randomUUID()}.${ext}`;
      try {
        const url = await withTimeout(uploadPropertyImage(file, name), UPLOAD_TIMEOUT_MS);
        if (url) {
          urls.push(url);
          stored = true;
        }
      } catch (e: any) {
        console.warn("Supabase upload failed, using data URL fallback:", e?.message);
      }
    }

    if (!stored) {
      urls.push(`data:${file.type};base64,${buf.toString("base64")}`);
    }
  }
  return { urls };
}

// Uploads a PDF document (e.g. a valuation certificate). Uses the same
// Supabase storage bucket when available, otherwise falls back to a base64
// data URL so the PDF is still delivered to the user.
export async function uploadPdf(
  file: File
): Promise<{ url: string; error?: string }> {
  if (!ALLOWED_PDF.includes(file.type)) {
    return { url: "", error: `Unsupported file type: ${file.type || "unknown"}` };
  }
  if (file.size > MAX_SIZE) {
    return { url: "", error: `File too large (max 5MB): ${file.name}` };
  }
  const buf = Buffer.from(await file.arrayBuffer());

  if (supabaseConfigured()) {
    const name = `${randomUUID()}.pdf`;
    try {
      const url = await withTimeout(uploadPropertyImage(file, name), UPLOAD_TIMEOUT_MS);
      if (url) return { url };
    } catch (e: any) {
      console.warn("Supabase upload failed, using data URL fallback:", e?.message);
    }
  }
  return { url: `data:application/pdf;base64,${buf.toString("base64")}` };
}
