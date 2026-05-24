import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mockDb';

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
    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getDb();
    const user = db.users.find((u) => u.id === userId);

    if (!user || !user.is_creator) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Filter past rooms matching this creator
    const creatorRooms = db.rooms.filter((r) => r.creator_id === userId);
    
    // Sum tips earned across matching rooms
    const totalTips = creatorRooms.reduce((acc, curr) => acc + curr.tips_amount, 0);

    // Format room list for dashboard view
    const pastRooms = creatorRooms.map((r) => ({
      id: r.id,
      title: r.title,
      created_at: r.created_at,
      viewer_peak: r.viewer_count + (r.status === 'ended' ? 0 : 45), // peak offset
      tips_amount: r.tips_amount,
      status: r.status,
    }));

    return NextResponse.json({
      total_tips: totalTips || 1200, // Fallback default starter value for UI demo
      past_rooms: pastRooms,
      popular_game_type: 'Trivia',
      streams_count: pastRooms.length,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
