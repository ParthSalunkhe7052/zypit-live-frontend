import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mockDb';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const resolvedParams = await params;
    const roomId = resolvedParams.roomId;

    const db = getDb();
    const room = db.rooms.find((r) => r.id === roomId);

    if (!room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }

    return NextResponse.json(room);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
