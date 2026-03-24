import { NextResponse } from 'next/server';
import { getPins, addPin, deletePin, updatePin } from '@/lib/storage';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
  const pins = getPins();
  return NextResponse.json({ pins });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { title, description, image_url, link } = body;

    if (!title || !image_url) {
      return NextResponse.json(
        { error: 'Başlık ve görsel URL gerekli' },
        { status: 400 }
      );
    }

    const pin = addPin({
      id: uuidv4(),
      title,
      description: description || '',
      image_url,
      link: link || '',
      status: 'queued', // queued, posted, failed
    });

    return NextResponse.json({ pin }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Pin ID gerekli' }, { status: 400 });
    }

    const pins = deletePin(id);
    return NextResponse.json({ pins });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json({ error: 'Pin ID gerekli' }, { status: 400 });
    }

    const pin = updatePin(id, updates);
    if (!pin) {
      return NextResponse.json({ error: 'Pin bulunamadı' }, { status: 404 });
    }

    return NextResponse.json({ pin });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
