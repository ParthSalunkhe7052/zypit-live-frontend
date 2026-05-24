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

export async function PATCH(request: Request) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { current_password, new_password } = await request.json();

    if (!current_password || !new_password) {
      return NextResponse.json({ error: 'Current password and new password are required' }, { status: 400 });
    }

    const db = getDb();
    const userIdx = db.users.findIndex((u) => u.id === userId);

    if (userIdx === -1) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (db.users[userIdx].password !== current_password) {
      return NextResponse.json({ error: 'Incorrect current password' }, { status: 400 });
    }

    db.users[userIdx].password = new_password;
    saveDb(db);

    return NextResponse.json({ message: 'Password updated successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
