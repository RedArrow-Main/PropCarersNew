import { NextResponse } from "next/server";
import { geocodeAddress } from "@/lib/geocode";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").trim();
  if (!q || q.length < 3) {
    return NextResponse.json({ error: "Missing query" }, { status: 400 });
  }
  const result = await geocodeAddress(q);
  if (!result) {
    return NextResponse.json({ error: "Address not found" }, { status: 404 });
  }
  return NextResponse.json(result);
}
