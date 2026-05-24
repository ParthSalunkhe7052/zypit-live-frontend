import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'mock_db.json');

export interface MockUser {
  id: string;
  email: string;
  username: string;
  password?: string;
  is_creator: boolean;
  display_name?: string;
  bio?: string;
  avatar_url?: string;
}

export interface MockRoom {
  id: string;
  title: string;
  creator_id: string;
  creator_username: string;
  status: 'open' | 'live' | 'ended';
  viewer_count: number;
  created_at: string;
  ended_at?: string;
  tips_amount: number;
}

export interface MockDbSchema {
  users: MockUser[];
  rooms: MockRoom[];
  tips: Array<{
    id: string;
    room_id: string;
    sender_username: string;
    amount: number;
    timestamp: string;
  }>;
}

const initialDb: MockDbSchema = {
  users: [
    {
      id: 'default-creator-id',
      email: 'creator@zypit.live',
      username: 'prime_streamer',
      password: 'password123',
      is_creator: true,
      display_name: 'Prime Streamer ⚡',
      bio: 'Professional esports player and dynamic live content creator.',
      avatar_url: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150',
    },
    {
      id: 'default-viewer-id',
      email: 'viewer@zypit.live',
      username: 'gamer_jack',
      password: 'password123',
      is_creator: false,
      display_name: 'Gamer Jack',
      bio: 'Tipping enthusiast and hardcore interactive games fan.',
      avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    }
  ],
  rooms: [
    {
      id: 'mock-room-1',
      title: 'Interactive Speedrun! Viewer vs Creator Chess Games 🏆',
      creator_id: 'default-creator-id',
      creator_username: 'prime_streamer',
      status: 'live',
      viewer_count: 1420,
      created_at: new Date().toISOString(),
      tips_amount: 320,
    },
    {
      id: 'mock-room-2',
      title: 'Trivia Arena! Win points and climb the active leaderboard 🧠',
      creator_id: 'default-creator-id',
      creator_username: 'prime_streamer',
      status: 'live',
      viewer_count: 850,
      created_at: new Date(Date.now() - 3600000).toISOString(),
      tips_amount: 150,
    }
  ],
  tips: [],
};

export const getDb = (): MockDbSchema => {
  try {
    if (!fs.existsSync(DB_PATH)) {
      fs.writeFileSync(DB_PATH, JSON.stringify(initialDb, null, 2), 'utf-8');
      return initialDb;
    }
    const data = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (e) {
    console.error('Error reading mock DB, returning initial state', e);
    return initialDb;
  }
};

export const saveDb = (db: MockDbSchema) => {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error writing mock DB', e);
  }
};
