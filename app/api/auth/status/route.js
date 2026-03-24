import { NextResponse } from 'next/server';
import { getAuth, clearAuth, saveAuth } from '@/lib/storage';

export async function GET() {
  const auth = getAuth();
  return NextResponse.json({
    connected: !!auth?.access_token,
    saved_at: auth?.saved_at || null,
  });
}

// Manuel token kaydetme (Pinterest Developer panelinden kopyalanan token)
export async function POST(request) {
  try {
    const body = await request.json();
    const { access_token } = body;

    if (!access_token || access_token.trim().length === 0) {
      return NextResponse.json({ error: 'Access token gerekli' }, { status: 400 });
    }

    saveAuth({
      access_token: access_token.trim(),
      token_type: 'bearer',
      scope: 'pins:read,boards:read,user_accounts:read',
      manual: true,
    });

    return NextResponse.json({ success: true, connected: true });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE() {
  clearAuth();
  return NextResponse.json({ success: true });
}
