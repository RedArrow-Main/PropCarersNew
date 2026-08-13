import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/admin';

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const properties = await prisma.property.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      owner: {
        select: { firstName: true, lastName: true, email: true, username: true },
      },
    },
  });

  return NextResponse.json({ properties });
}

export async function POST(req: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const title = String(body?.title ?? '').trim();
  const address = String(body?.address ?? '').trim();
  const category = String(body?.category ?? '').trim();
  const ownerId = String(body?.ownerId ?? '').trim();
  const imagesRaw = Array.isArray(body?.images)
    ? body.images.map((x: any) => String(x).trim()).filter(Boolean)
    : [];
  const image = imagesRaw[0] ?? (body?.image ? String(body.image).trim() : null);
  const status = body?.status ? String(body.status).trim() : 'VACANT';
  const monthlyRentRaw = Number(body?.monthlyRent);
  const monthlyRent = Number.isFinite(monthlyRentRaw) ? Math.max(0, Math.floor(monthlyRentRaw)) : 0;

  if (!title || !address || !category || !ownerId) {
    return NextResponse.json(
      { error: 'Title, address, category and owner are required' },
      { status: 400 }
    );
  }

  const owner = await prisma.user.findUnique({ where: { id: ownerId } });
  if (!owner) {
    return NextResponse.json({ error: 'Selected owner does not exist' }, { status: 400 });
  }

  try {
    const property = await prisma.property.create({
      data: {
        title,
        address,
        category,
        monthlyRent,
        status: status as any,
        image,
        images: imagesRaw,
        ownerId,
      },
      include: {
        owner: {
          select: { firstName: true, lastName: true, email: true, username: true },
        },
      },
    });
    return NextResponse.json({ property }, { status: 201 });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Failed to create property';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
