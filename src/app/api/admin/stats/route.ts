import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/admin';

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const [users, properties, rentals, issues, agreements, utilityBills] = await Promise.all([
    prisma.user.count(),
    prisma.property.count(),
    prisma.rentalTransaction.count(),
    prisma.issue.count(),
    prisma.agreement.count(),
    prisma.utilityBill.count(),
  ]);

  return NextResponse.json({
    stats: { users, properties, rentals, issues, agreements, utilityBills },
  });
}
