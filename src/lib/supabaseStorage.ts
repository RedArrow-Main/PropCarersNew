import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const BUCKET = "property-images";
const ALLOWED_MIME = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
];

let client: SupabaseClient | null = null;
let bucketReady: Promise<void> | null = null;

export function supabaseConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

function getClient(): SupabaseClient | null {
  if (!supabaseConfigured()) return null;
  if (!client) {
    client = createClient(
      process.env.SUPABASE_URL as string,
      process.env.SUPABASE_SERVICE_ROLE_KEY as string,
      { auth: { persistSession: false } }
    );
  }
  return client;
}

async function ensureBucket(c: SupabaseClient) {
  if (bucketReady) return bucketReady;
  bucketReady = (async () => {
    const { data: buckets } = await c.storage.listBuckets();
    if (!buckets?.find((b) => b.name === BUCKET)) {
      await c.storage.createBucket(BUCKET, {
        public: true,
        fileSizeLimit: 5 * 1024 * 1024,
        allowedMimeTypes: ALLOWED_MIME,
      });
    }
  })().catch(() => {});
  return bucketReady;
}

export async function uploadPropertyImage(
  file: File,
  uniqueName: string
): Promise<string | null> {
  const c = getClient();
  if (!c) return null;
  await ensureBucket(c);
  const buf = Buffer.from(await file.arrayBuffer());
  const { error } = await c.storage
    .from(BUCKET)
    .upload(uniqueName, buf, { contentType: file.type, upsert: true });
  if (error) throw error;
  const { data } = c.storage.from(BUCKET).getPublicUrl(uniqueName);
  return data.publicUrl;
}
