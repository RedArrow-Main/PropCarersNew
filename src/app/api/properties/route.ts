import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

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
    image: p.image,
    images: p.images,
    category: p.category,
    detail: p.detail,
    ownerId: p.ownerId,
  }));

  const rentalTransactions: Record<number, any[]> = {};
  const maintenanceTransactions: Record<number, any[]> = {};
  const utilityBillTransactions: Record<number, any[]> = {};

  for (const p of properties) {
    rentalTransactions[p.id] = p.rentalTransactions.map((t) => ({
      invoice: t.invoice,
      month: t.month,
      bankAccount: t.bankAccount,
      totalRent: t.totalRent,
      serviceCharges: t.serviceCharges,
      deposited: t.deposited,
    }));
    maintenanceTransactions[p.id] = p.maintenanceTransactions.map((t) => ({
      invoice: t.invoice,
      month: t.month,
      description: t.description,
      workStatus: t.workStatus,
      billStatus: t.billStatus,
      billAmount: t.billAmount,
    }));
    utilityBillTransactions[p.id] = p.utilityBills.map((t) => ({
      date: t.month,
      billType: t.type,
      billStatus: t.status === 'Paid' ? 'Paid' : 'Un-Paid',
      billAmount: t.amount,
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
  const { title, address, monthlyRent, category, status, images } = body as {
    title?: string;
    address?: string;
    monthlyRent?: number | string;
    category?: string;
    status?: string;
    images?: string[];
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

  const property = await prisma.property.create({
    data: {
      title: title.trim(),
      address: address.trim(),
      monthlyRent: Number(monthlyRent) || 0,
      category: cat,
      status: st as any,
      ownerId: session.userId,
      image: imgArr[0] || null,
      images: imgArr,
    },
  });

  return NextResponse.json({ property }, { status: 201 });
}
