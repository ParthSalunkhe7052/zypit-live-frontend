import { NextResponse } from 'next/server';
import { getDb, saveDb } from '@/lib/mockDb';

function getUserIdFromRequest(request: Request): string | null {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;

  try {
    const token = authHeader.substring(7);
    const payloadSegment = token.split('.')[1];
    // Base64url decode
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

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Return user details without password
    const { password, ...safeUser } = user;
    return NextResponse.json(safeUser);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const db = getDb();
    const userIdx = db.users.findIndex((u) => u.id === userId);

    if (userIdx === -1) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Update fields
    const updatedUser = {
      ...db.users[userIdx],
      display_name: body.display_name !== undefined ? body.display_name : db.users[userIdx].display_name,
      bio: body.bio !== undefined ? body.bio : db.users[userIdx].bio,
      avatar_url: body.avatar_url !== undefined ? body.avatar_url : db.users[userIdx].avatar_url,
      is_creator: body.is_creator !== undefined ? body.is_creator : db.users[userIdx].is_creator,
    };

    db.users[userIdx] = updatedUser;
    saveDb(db);

    const { password, ...safeUser } = updatedUser;
    return NextResponse.json(safeUser);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
