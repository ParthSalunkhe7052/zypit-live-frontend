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

export async function POST(request: Request) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = await request.json();

    if (!razorpay_payment_id || !razorpay_order_id) {
      return NextResponse.json({ error: 'Payment and Order IDs are required' }, { status: 400 });
    }

    const db = getDb();
    const user = db.users.find((u) => u.id === userId);
    
    if (!user) {
      return NextResponse.json({ error: 'User session invalid' }, { status: 401 });
    }

    // Append tip to database
    const amount = 50; // Mock standard fallback amount or deduce from mock order ID
    const newTip = {
      id: razorpay_payment_id,
      room_id: 'mock-room-1', // Default room fallback for mock verification
      sender_username: user.username,
      amount: amount,
      timestamp: new Date().toISOString(),
    };

    db.tips.push(newTip);
    
    // Aggregation: increment tips_amount in matching rooms
    const rIdx = db.rooms.findIndex(r => r.status === 'live');
    if (rIdx !== -1) {
      db.rooms[rIdx].tips_amount += amount;
      newTip.room_id = db.rooms[rIdx].id;
    }
    
    saveDb(db);

    return NextResponse.json({ status: 'payment_verified' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
