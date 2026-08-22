import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/admin';
import { geocodeAddress } from '@/lib/geocode';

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
  const description = body?.description ? String(body.description).trim() : null;
  const listingType = body?.listingType === 'SALE' ? 'SALE' : 'RENT';
  const latitude = typeof body?.latitude === 'number' && !isNaN(body.latitude) ? body.latitude : null;
  const longitude = typeof body?.longitude === 'number' && !isNaN(body.longitude) ? body.longitude : null;
  const imagesRaw = Array.isArray(body?.images)
    ? body.images.map((x: any) => String(x).trim()).filter(Boolean)
    : [];
  const image = imagesRaw[0] ?? (body?.image ? String(body.image).trim() : null);
  const status = body?.status ? String(body.status).trim() : 'VACANT';
  const monthlyRentRaw = Number(body?.monthlyRent);
  const monthlyRent = Number.isFinite(monthlyRentRaw) ? Math.max(0, Math.floor(monthlyRentRaw)) : 0;

  const bedrooms = Number(body?.bedrooms) || 0;
  const baths = Number(body?.baths) || 0;
  const kitchens = Number(body?.kitchens) || 0;
  const floors = Number(body?.floors) || 0;
  const livingRooms = Number(body?.livingRooms) || 0;
  const parking = Number(body?.parking) || 0;
  const guestRooms = Number(body?.guestRooms) || 0;
  const maxGuests = Number(body?.maxGuests) || 0;
  const amenityList = Array.isArray(body?.amenities)
    ? body.amenities.map((x: any) => String(x).trim()).filter(Boolean)
    : [];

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
  let finalLat = latitude;
  let finalLng = longitude;
  if (finalLat == null && finalLng == null && address?.trim()) {
    const g = await geocodeAddress(address);
    if (g) {
      finalLat = g.lat;
      finalLng = g.lng;
    }
  }

  const property = await prisma.property.create({
    data: {
      title,
      address,
      category,
      monthlyRent,
      status: status as any,
      image,
      images: imagesRaw,
      description,
      listingType,
      latitude: finalLat,
      longitude: finalLng,
      ownerId,
      detail: {
        overview: description || "",
        builtYear: 0,
        area: body?.area ? String(body.area).trim() : "",
        bedrooms,
        baths,
        kitchens,
        floors,
        livingRooms,
        parking,
        guestRooms,
        surveillance: amenityList.includes("CCTV") || amenityList.includes("24/7 Security"),
        maxGuests,
        amenities: amenityList,
        status: status as any,
        startingDate: "",
        tenant: "",
        tenantContact: "",
        occupation: "",
        images: [],
        monthlyData: [],
      } as any,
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
