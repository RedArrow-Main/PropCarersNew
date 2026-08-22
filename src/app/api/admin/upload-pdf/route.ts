import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin";
import { uploadPdf } from "@/lib/imageUpload";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const { url, error } = await uploadPdf(file);
  if (error) return NextResponse.json({ error }, { status: 400 });

  return NextResponse.json({ url });
}