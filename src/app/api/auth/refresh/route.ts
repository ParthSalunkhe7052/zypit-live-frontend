import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mockDb';

export async function POST(request: Request) {
  try {
    const { refresh_token } = await request.json();

    if (!refresh_token || !refresh_token.startsWith('mock-refresh-token-')) {
      return NextResponse.json({ error: 'Invalid refresh token' }, { status: 401 });
    }

    // Extract user ID from token
    const parts = refresh_token.split('-');
    const userId = parts.slice(3, -1).join('-') || parts[3]; // Handles dashes in UUID/ID

    const db = getDb();
    const user = db.users.find((u) => u.id === userId);

    if (!user) {
      return NextResponse.json({ error: 'User session not found' }, { status: 401 });
    }

    const base64UrlEncode = (str: string) => {
      const base64 = Buffer.from(str).toString('base64');
      return base64.replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
    };

    const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = base64UrlEncode(
      JSON.stringify({
        sub: user.id,
        id: user.id,
        email: user.email,
        username: user.username,
        is_creator: user.is_creator,
        avatar_url: user.avatar_url,
        bio: user.bio,
        display_name: user.display_name,
        exp: Math.floor(Date.now() / 1000) + 7200,
      })
    );
    const access_token = `${header}.${payload}.mocksignature`;
    const new_refresh_token = `mock-refresh-token-${user.id}-${Math.random().toString(36).substring(2, 9)}`;

    return NextResponse.json({
      access_token,
      refresh_token: new_refresh_token,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
