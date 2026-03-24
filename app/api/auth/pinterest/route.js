import { NextResponse } from 'next/server';
import { getAuthorizationUrl } from '@/lib/pinterest';

export async function GET() {
  try {
    const url = getAuthorizationUrl();
    return NextResponse.redirect(url);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
