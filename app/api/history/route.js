import { NextResponse } from 'next/server';
import { getPostHistory } from '@/lib/storage';

export async function GET() {
  const history = getPostHistory();
  return NextResponse.json({ history });
}
