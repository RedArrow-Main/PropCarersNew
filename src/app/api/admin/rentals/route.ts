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
