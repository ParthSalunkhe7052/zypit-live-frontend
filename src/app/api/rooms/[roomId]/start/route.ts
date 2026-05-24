import { NextResponse } from 'next/server';
import { getDb, saveDb } from '@/lib/mockDb';

function getUserIdFromRequest(request: Request): string | null {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;

  try {
    const token = authHeader.substring(7);
    const payloadSegment = token.split('.')[1];
    const base64 = payloadSegment.replace(/-/g, '+').replace(/_/g, '/');
    const jsonStr = Buffer.from(base64, 'base64').toString('utf-8');
    const payload = JSON.parse(jsonStr);
    return payload.sub || payload.id || null;
  } catch (e) {
    return null;
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const resolvedParams = await params;
    const roomId = resolvedParams.roomId;

    const db = getDb();
    const roomIdx = db.rooms.findIndex((r) => r.id === roomId);

    if (roomIdx === -1) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }

    if (db.rooms[roomIdx].creator_id !== userId) {
      return NextResponse.json({ error: 'Only the creator can start this stream' }, { status: 403 });
    }

    // Toggle live
    db.rooms[roomIdx].status = 'live';
    db.rooms[roomIdx].viewer_count = Math.floor(Math.random() * 400) + 100; // Mock viewer count
    saveDb(db);

    return NextResponse.json(db.rooms[roomIdx]);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
