import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { geocodeAddress } from '@/lib/geocode';

const CATEGORIES = ["Residential", "Commercial", "Apartment", "Co-Space", "Land"];
const STATUSES = ["VACANT", "RENTED", "MAINTENANCE"];

export async function GET() {
  const properties = await prisma.property.findMany({
    orderBy: { id: 'asc' },
    include: {
      rentalTransactions: true,
      maintenanceTransactions: true,
      utilityBills: true,
    },
  });

  const allProperties = properties.map((p) => ({
    id: p.id,
    title: p.title,
    address: p.address,
    monthlyRent: p.monthlyRent,
    value: p.value,
    image: p.image,
    images: p.images,
    category: p.category,
    description: p.description,
    listingType: p.listingType,
    latitude: p.latitude,
    longitude: p.longitude,
    detail: p.detail,
    ownerId: p.ownerId,
  }));

  const rentalTransactions: Record<number, any[]> = {};
  const maintenanceTransactions: Record<number, any[]> = {};
  const utilityBillTransactions: Record<number, any[]> = {};

  for (const p of properties) {
    rentalTransactions[p.id] = p.rentalTransactions.map((t) => ({
      id: t.id,
      invoice: t.invoice,
      month: t.month,
      bankAccount: t.bankAccount,
      totalRent: t.totalRent,
      serviceCharges: t.serviceCharges,
      deposited: t.deposited,
      maintenance: t.maintenance,
      utilityBills: t.utilityBills,
      misc: t.misc,
      tenantName: t.tenantName,
      paymentStatus: t.paymentStatus,
      notes: t.notes,
      receiptUrl: t.receiptUrl,
    }));
    maintenanceTransactions[p.id] = p.maintenanceTransactions.map((t) => ({
      id: t.id,
      invoice: t.invoice,
      month: t.month,
      description: t.description,
      workStatus: t.workStatus,
      billStatus: t.billStatus,
      billAmount: t.billAmount,
      receiptUrl: t.receiptUrl,
    }));
    utilityBillTransactions[p.id] = p.utilityBills.map((t) => ({
      id: t.id,
      date: t.month,
      billType: t.type,
      billStatus: t.status === 'Paid' ? 'Paid' : 'Un-Paid',
      billAmount: t.amount,
      receiptUrl: t.receiptUrl,
    }));
  }

  return NextResponse.json({
    allProperties,
    rentalTransactions,
    maintenanceTransactions,
    utilityBillTransactions,
  });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const { title, address, monthlyRent, value, category, status, images, description, listingType, latitude, longitude, area, bedrooms, baths, kitchens, floors, livingRooms, parking, guestRooms, maxGuests, amenities } = body as {
    title?: string;
    address?: string;
    monthlyRent?: number | string;
    value?: number | string;
    category?: string;
    status?: string;
    images?: string[];
    description?: string;
    listingType?: string;
    latitude?: number;
    longitude?: number;
    area?: string;
    bedrooms?: number | string;
    baths?: number | string;
    kitchens?: number | string;
    floors?: number | string;
    livingRooms?: number | string;
    parking?: number | string;
    guestRooms?: number | string;
    maxGuests?: number | string;
    amenities?: string[];
  };

  if (!title?.trim() || !address?.trim()) {
    return NextResponse.json(
      { error: "Title and address are required" },
      { status: 400 }
    );
  }

  const cat = CATEGORIES.includes(category || "") ? category! : "Residential";
  const st = STATUSES.includes(status || "") ? status! : "VACANT";
  const imgArr = Array.isArray(images)
    ? images.filter((s) => typeof s === "string" && s.trim()).map((s) => s.trim())
    : [];

  let finalLat = typeof latitude === "number" && !isNaN(latitude) ? latitude : null;
  let finalLng = typeof longitude === "number" && !isNaN(longitude) ? longitude : null;
  if (finalLat == null && finalLng == null && address?.trim()) {
    const g = await geocodeAddress(address);
    if (g) {
      finalLat = g.lat;
      finalLng = g.lng;
    }
  }

  const amenityList = Array.isArray(amenities)
    ? amenities.filter((a) => typeof a === "string" && a.trim())
    : [];

  const property = await prisma.property.create({
    data: {
      title: title.trim(),
      address: address.trim(),
      monthlyRent: Number(monthlyRent) || 0,
      value: Number(value) || 0,
      category: cat,
      status: st as any,
      ownerId: session.userId,
      image: imgArr[0] || null,
      images: imgArr,
      description: description?.toString().trim() || null,
      listingType: listingType === "SALE" ? "SALE" : "RENT",
      latitude: finalLat,
      longitude: finalLng,
      detail: {
        overview: description?.toString().trim() || "",
        builtYear: 0,
        area: area?.toString().trim() || "",
        bedrooms: Number(bedrooms) || 0,
        baths: Number(baths) || 0,
        kitchens: Number(kitchens) || 0,
        floors: Number(floors) || 0,
        livingRooms: Number(livingRooms) || 0,
        parking: Number(parking) || 0,
        guestRooms: Number(guestRooms) || 0,
        surveillance: amenityList.includes("CCTV") || amenityList.includes("24/7 Security"),
        maxGuests: Number(maxGuests) || 0,
        amenities: amenityList,
        status: st as any,
        startingDate: "",
        tenant: "",
        tenantContact: "",
        occupation: "",
        images: [],
        monthlyData: [],
      } as any,
    },
  });

  return NextResponse.json({ property }, { status: 201 });
}
