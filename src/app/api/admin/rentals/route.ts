import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/admin';

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const rentals = await prisma.rentalTransaction.findMany({
    orderBy: { id: 'desc' },
    include: {
      property: { select: { title: true, address: true } },
    },
  });

  return NextResponse.json({ rentals });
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

  const propertyId = Number(body?.propertyId);
  const invoice = String(body?.invoice ?? '').trim();
  const month = String(body?.month ?? '').trim();
  const bankAccount = body?.bankAccount ? String(body.bankAccount).trim() : null;
  const totalRent = Number(body?.totalRent ?? 0);
  const serviceCharges = Number(body?.serviceCharges ?? 0);
  const deposited = Number(body?.deposited ?? 0);
  const maintenance = Number(body?.maintenance ?? 0);
  const utilityBills = Number(body?.utilityBills ?? 0);
  const misc = Number(body?.misc ?? 0);
  const tenantName = body?.tenantName ? String(body.tenantName).trim() : null;
  const paymentStatus = ["PAID", "PARTIAL", "UNPAID"].includes(String(body?.paymentStatus))
    ? String(body.paymentStatus)
    : "UNPAID";
  const notes = body?.notes ? String(body.notes).trim() : null;
  const receiptUrl = body?.receiptUrl ? String(body.receiptUrl).trim() : null;

  if (!Number.isInteger(propertyId) || propertyId <= 0) {
    return NextResponse.json({ error: 'Valid property is required' }, { status: 400 });
  }
  if (!invoice || !month) {
    return NextResponse.json({ error: 'Invoice and month are required' }, { status: 400 });
  }
  if (!Number.isFinite(totalRent) || totalRent < 0) {
    return NextResponse.json({ error: 'Invalid total rent' }, { status: 400 });
  }

  const property = await prisma.property.findUnique({ where: { id: propertyId } });
  if (!property) {
    return NextResponse.json({ error: 'Property not found' }, { status: 404 });
  }

  try {
    const rental = await prisma.rentalTransaction.create({
      data: {
        propertyId,
        invoice,
        month,
        bankAccount,
        totalRent,
        serviceCharges,
        deposited,
        maintenance,
        utilityBills,
        misc,
        tenantName,
        paymentStatus,
        notes,
        receiptUrl,
      },
      include: {
        property: { select: { title: true, address: true } },
      },
    });

    return NextResponse.json({ rental }, { status: 201 });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Failed to create rental transaction';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
