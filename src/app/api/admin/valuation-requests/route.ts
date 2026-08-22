import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/admin';

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const requests = await prisma.valuationRequest.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ requests });
}

export async function POST(req: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json().catch(() => ({}));
  const id = Number(body?.id);
  if (!id) {
    return NextResponse.json({ error: 'Request id is required' }, { status: 400 });
  }

  const valuationAmount = body?.valuationAmount != null && body.valuationAmount !== '' ? Number(body.valuationAmount) : null;
  const valuationNotes = body?.valuationNotes?.toString().trim() || null;
  const valuationPdfUrl = body?.valuationPdfUrl?.toString().trim() || null;
  const status = body?.status?.toString().trim() || 'COMPLETED';

  const updated = await prisma.valuationRequest
    .update({
      where: { id },
      data: {
        valuationAmount,
        valuationNotes,
        valuationPdfUrl,
        status,
        respondedAt: new Date(),
      },
    })
    .catch((e) => {
      if (e?.code === "P2025") {
        return null;
      }
      throw e;
    });

  if (!updated) {
    return NextResponse.json(
      { error: "Valuation request not found. It may have been deleted." },
      { status: 404 }
    );
  }

  if (updated.ownerId) {
    await prisma.notification.create({
      data: {
        userId: updated.ownerId,
        type: 'valuation_response',
        title: 'Valuation Received',
        message: updated.valuationAmount
          ? `Your valuation for "${updated.propertyTitle || 'your property'}" is ready: ${updated.valuationAmount.toLocaleString()} PKR.`
          : `Your valuation for "${updated.propertyTitle || 'your property'}" is ready. View the details.`,
        link: '/dashboard?section=valuations',
      },
    });
  }

  return NextResponse.json({ ok: true, request: updated });
}
