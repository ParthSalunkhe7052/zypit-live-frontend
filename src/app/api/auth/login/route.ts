import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mockDb';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const db = getDb();

    // Find user record
    const user = db.users.find(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase() &&
        u.password === password
    );

    if (!user) {
      return NextResponse.json({ error: 'Incorrect email or password' }, { status: 401 });
    }

    // Helper for base64url encoding
    const base64UrlEncode = (str: string) => {
      const base64 = Buffer.from(str).toString('base64');
      return base64.replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
    };

    // Construct mock JWT structure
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
        exp: Math.floor(Date.now() / 1000) + 7200, // Expires in 2 hours
      })
    );
    const access_token = `${header}.${payload}.mocksignature`;
    const refresh_token = `mock-refresh-token-${user.id}-${Math.random().toString(36).substring(2, 9)}`;

    return NextResponse.json({
      access_token,
      refresh_token,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
