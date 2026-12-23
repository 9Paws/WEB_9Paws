import { NextResponse } from 'next/server';
import { confirmTransfer } from '@/lib/bill-api';

export async function POST(
  _request: Request,
  context: { params: Promise<{ token: string; memberId: string }> }
) {
  const { token, memberId } = await context.params;
  const result = await confirmTransfer(token, memberId);

  if (!result.ok) {
    const status =
      result.httpStatus && result.httpStatus >= 400 ? result.httpStatus : 502;
    return NextResponse.json(
      { error: 'confirm_failed' },
      { status, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  return NextResponse.json(
    { status: result.status, persisted: result.persisted },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
}
