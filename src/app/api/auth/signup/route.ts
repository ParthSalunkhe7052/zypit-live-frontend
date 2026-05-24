import { NextResponse } from 'next/server';
import { getDb, saveDb, MockUser } from '@/lib/mockDb';

export async function POST(request: Request) {
  try {
    const { username, email, password, is_creator } = await request.json();

    if (!username || !email || !password) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    const db = getDb();

    // Check username uniqueness
    const usernameExists = db.users.some(
      (u) => u.username.toLowerCase() === username.toLowerCase()
    );
    if (usernameExists) {
      return NextResponse.json({ message: 'Username is already taken' }, { status: 409 });
    }

    // Check email uniqueness
    const emailExists = db.users.some(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );
    if (emailExists) {
      return NextResponse.json({ message: 'Email already registered' }, { status: 409 });
    }

    // Add user record
    const newUser: MockUser = {
      id: 'mock-user-' + Math.random().toString(36).substring(2, 9),
      email: email.toLowerCase(),
      username: username.trim(),
      password,
      is_creator: !!is_creator,
      display_name: username.trim(),
      bio: '',
      avatar_url: '',
    };

    db.users.push(newUser);
    saveDb(db);

    // Bypass/Auto-login: Generate tokens immediately
    const base64UrlEncode = (str: string) => {
      const base64 = Buffer.from(str).toString('base64');
      return base64.replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
    };

    const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = base64UrlEncode(
      JSON.stringify({
        sub: newUser.id,
        id: newUser.id,
        email: newUser.email,
        username: newUser.username,
        is_creator: newUser.is_creator,
        avatar_url: newUser.avatar_url,
        bio: newUser.bio,
        display_name: newUser.display_name,
        exp: Math.floor(Date.now() / 1000) + 7200,
      })
    );
    const access_token = `${header}.${payload}.mocksignature`;
    const refresh_token = `mock-refresh-token-${newUser.id}-${Math.random().toString(36).substring(2, 9)}`;

    return NextResponse.json({
      message: 'Registration successful',
      access_token,
      refresh_token,
    }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
