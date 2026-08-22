import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/admin';
import { BillStatus } from '@prisma/client';

const normalizeBillStatus = (val?: string): BillStatus => {
  const s = String(val ?? '').toLowerCase();
  if (s === 'paid') return BillStatus.Paid;
  return BillStatus.UnPaid;
};

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const utilityBills = await prisma.utilityBill.findMany({
    orderBy: { id: 'desc' },
    include: {
      property: {
        select: {
          title: true,
          address: true,
          owner: { select: { firstName: true, lastName: true, email: true } },
        },
      },
    },
  });

  return NextResponse.json({ utilityBills });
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
  const type = body?.type ? String(body.type).trim() : null;
  const amount = Number(body?.amount ?? 0);
  const status = normalizeBillStatus(body?.status);
  const receiptUrl = body?.receiptUrl ? String(body.receiptUrl).trim() : null;

  if (!Number.isInteger(propertyId) || propertyId <= 0) {
    return NextResponse.json({ error: 'Valid property is required' }, { status: 400 });
  }
  if (!invoice || !month) {
    return NextResponse.json({ error: 'Invoice and month are required' }, { status: 400 });
  }
  if (!Number.isFinite(amount) || amount < 0) {
    return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
  }

  const property = await prisma.property.findUnique({ where: { id: propertyId } });
  if (!property) {
    return NextResponse.json({ error: 'Property not found' }, { status: 404 });
  }

  try {
    const record = await prisma.utilityBill.create({
      data: {
        propertyId,
        invoice,
        month,
        type,
        amount,
        status,
        receiptUrl,
      },
      include: {
        property: {
          select: {
            title: true,
            address: true,
            owner: { select: { firstName: true, lastName: true, email: true } },
          },
        },
      },
    });

    return NextResponse.json({ utilityBill: record }, { status: 201 });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Failed to create utility bill';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
