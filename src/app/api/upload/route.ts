import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { uploadImages } from "@/lib/imageUpload";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const entries = form.getAll("file").filter(
    (f): f is File => f instanceof File && f.size > 0
  );
  if (entries.length === 0) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const { urls, error } = await uploadImages(entries);
  if (error) return NextResponse.json({ error }, { status: 400 });

  return NextResponse.json({ urls });
}
