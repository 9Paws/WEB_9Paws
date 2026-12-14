import { NextResponse } from 'next/server';
import { getBill } from '@/lib/bill-api';

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const result = await getBill(token);

  if (!result.ok) {
    const status =
      result.reason === 'not_found' ? 404 : result.reason === 'expired' ? 410 : 502;
    return NextResponse.json(
      { reason: result.reason },
      { status, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  return NextResponse.json(result.bill, {
    status: 200,
    headers: { 'Cache-Control': 'no-store' },
  });
}
