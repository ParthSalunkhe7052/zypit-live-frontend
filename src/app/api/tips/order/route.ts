import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { amount, room_id } = await request.json();

    if (!amount || !room_id) {
      return NextResponse.json({ error: 'Amount and room_id are required' }, { status: 400 });
    }

    // Mock Razorpay Order response
    return NextResponse.json({
      order_id: 'order_mock_' + Math.random().toString(36).substring(2, 9),
      key_id: 'rzp_test_mockKeyId12345',
      amount: amount * 100, // Razorpay works in subunits (paise for INR)
      currency: 'INR',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
