import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/admin';

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      email: true,
      username: true,
      firstName: true,
      lastName: true,
      contact: true,
      cnic: true,
      address: true,
      role: true,
      createdAt: true,
      _count: { select: { properties: true } },
    },
  });

  return NextResponse.json({ users });
}
