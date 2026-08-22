import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/admin';
import { WorkStatus, BillStatus } from '@prisma/client';

const normalizeWorkStatus = (val?: string): WorkStatus => {
  const s = String(val ?? '').toLowerCase();
  if (s === 'completed') return WorkStatus.Completed;
  if (s === 'uncomplete' || s === 'un_complete' || s === 'un-complete') return WorkStatus.UnComplete;
  return WorkStatus.InProgress;
};

const normalizeBillStatus = (val?: string): BillStatus => {
  const s = String(val ?? '').toLowerCase();
  if (s === 'paid') return BillStatus.Paid;
  return BillStatus.UnPaid;
};

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const maintenance = await prisma.maintenanceTransaction.findMany({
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

  return NextResponse.json({ maintenance });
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
  const description = body?.description ? String(body.description).trim() : null;
  const workStatus = normalizeWorkStatus(body?.workStatus);
  const billStatus = normalizeBillStatus(body?.billStatus);
  const billAmount = Number(body?.billAmount ?? 0);
  const receiptUrl = body?.receiptUrl ? String(body.receiptUrl).trim() : null;

  if (!Number.isInteger(propertyId) || propertyId <= 0) {
    return NextResponse.json({ error: 'Valid property is required' }, { status: 400 });
  }
  if (!invoice || !month) {
    return NextResponse.json({ error: 'Invoice and month are required' }, { status: 400 });
  }
  if (!Number.isFinite(billAmount) || billAmount < 0) {
    return NextResponse.json({ error: 'Invalid bill amount' }, { status: 400 });
  }

  const property = await prisma.property.findUnique({ where: { id: propertyId } });
  if (!property) {
    return NextResponse.json({ error: 'Property not found' }, { status: 404 });
  }

  try {
    const record = await prisma.maintenanceTransaction.create({
      data: {
        propertyId,
        invoice,
        month,
        description,
        workStatus,
        billStatus,
        billAmount,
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

    return NextResponse.json({ maintenance: record }, { status: 201 });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Failed to create maintenance transaction';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
