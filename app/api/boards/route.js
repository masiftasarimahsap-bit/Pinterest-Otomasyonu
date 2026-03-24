import { NextResponse } from 'next/server';
import { getAuth } from '@/lib/storage';
import { getBoards } from '@/lib/pinterest';

export async function GET() {
  try {
    const auth = getAuth();
    if (!auth?.access_token) {
      return NextResponse.json({ error: 'Pinterest hesabı bağlı değil' }, { status: 401 });
    }

    const boards = await getBoards(auth.access_token);
    return NextResponse.json({ boards });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
