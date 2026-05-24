import { NextResponse } from 'next/server';
import { getDb, saveDb, MockRoom } from '@/lib/mockDb';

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

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const creatorId = searchParams.get('creator_id');

    const db = getDb();
    let filteredRooms = db.rooms;

    // Filter by creator_id if specified
    if (creatorId) {
      filteredRooms = filteredRooms.filter((r) => r.creator_id === creatorId);
    } else {
      // For browse, show only live or open rooms
      filteredRooms = filteredRooms.filter((r) => r.status === 'live' || r.status === 'open');
    }

    // Sort: live first, then newest
    filteredRooms.sort((a, b) => {
      if (a.status === 'live' && b.status !== 'live') return -1;
      if (a.status !== 'live' && b.status === 'live') return 1;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    // Pagination slice
    const startIndex = (page - 1) * limit;
    const paginatedRooms = filteredRooms.slice(startIndex, startIndex + limit);

    return NextResponse.json(paginatedRooms);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { title } = await request.json();
    if (!title || !title.trim()) {
      return NextResponse.json({ error: 'Room title is required' }, { status: 400 });
    }

    const db = getDb();
    const user = db.users.find((u) => u.id === userId);

    if (!user || !user.is_creator) {
      return NextResponse.json({ error: 'Only creators can start live streams' }, { status: 403 });
    }

    const newRoom: MockRoom = {
      id: 'mock-room-' + Math.random().toString(36).substring(2, 9),
      title: title.trim(),
      creator_id: user.id,
      creator_username: user.username,
      status: 'open', // Starts as open, then creator calls /start to mark 'live'
      viewer_count: 0,
      created_at: new Date().toISOString(),
      tips_amount: 0,
    };

    db.rooms.push(newRoom);
    saveDb(db);

    return NextResponse.json(newRoom, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
