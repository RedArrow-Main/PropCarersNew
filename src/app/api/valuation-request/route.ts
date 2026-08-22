import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function POST(req: Request) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const {
    propertyId,
    propertyTitle,
    name,
    email,
    phone,
    preferredDate,
    message,
  } = body as {
    propertyId?: number | string;
    propertyTitle?: string;
    name?: string;
    email?: string;
    phone?: string;
    preferredDate?: string;
    message?: string;
  };

  if (!name?.trim() || !email?.trim()) {
    return NextResponse.json({ error: 'Name and email are required' }, { status: 400 });
  }

  const created = await prisma.valuationRequest.create({
    data: {
      propertyId: propertyId ? Number(propertyId) : null,
      propertyTitle: propertyTitle?.toString().trim() || null,
      ownerId: session.userId,
      name: name.trim(),
      email: email.trim(),
      phone: phone?.toString().trim() || null,
      preferredDate: preferredDate?.toString().trim() || null,
      message: message?.toString().trim() || null,
      status: 'PENDING',
    },
  });

  const propertyLabel = propertyTitle?.toString().trim() || 'a property';
  const requester = name.trim();
  const admins = await prisma.user.findMany({ where: { role: 'ADMIN' } });
  if (admins.length > 0) {
    await prisma.notification.createMany({
      data: admins.map((a) => ({
        userId: a.id,
        type: 'valuation_request',
        title: 'New Valuation Request',
        message: `${requester} requested a valuation for "${propertyLabel}".`,
        link: null,
      })),
    });
  }

  return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
}

export async function GET() {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const requests = await prisma.valuationRequest.findMany({
    where: { ownerId: session.userId },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ requests });
}
