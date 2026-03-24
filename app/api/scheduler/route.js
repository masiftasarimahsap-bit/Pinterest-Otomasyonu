import { NextResponse } from 'next/server';
import { getScheduleConfig, saveScheduleConfig } from '@/lib/storage';
import { canPostNow, postNextPin, getNextPinToPost } from '@/lib/scheduler';

export async function GET() {
  const config = getScheduleConfig();
  const nextPin = getNextPinToPost();
  const postStatus = canPostNow();

  return NextResponse.json({
    config,
    next_pin: nextPin ? { id: nextPin.id, title: nextPin.title } : null,
    can_post: postStatus,
  });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const config = getScheduleConfig();

    const updated = {
      ...config,
      ...body,
    };

    saveScheduleConfig(updated);
    return NextResponse.json({ config: updated });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Manuel tetikleme
export async function PUT() {
  try {
    const result = await postNextPin();
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
