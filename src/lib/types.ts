export interface UserResponse {
  id: string;
  email: string;
  username: string;
  is_creator: boolean;
  avatar_url?: string;
  bio?: string;
  display_name?: string;
}

export interface ProfileResponse {
  id: string;
  username: string;
  display_name?: string;
  bio?: string;
  avatar_url?: string;
  is_creator: boolean;
}

export interface RoomResponse {
  id: string;
  title: string;
  creator_id: string;
  creator_username: string;
  status: 'open' | 'live' | 'ended';
  viewer_count: number;
  created_at: string;
  ended_at?: string;
}

export interface ChatMessage {
  id: string;
  sender_username: string;
  content: string;
  timestamp: string;
  is_creator?: boolean;
}

export interface PollConfig {
  question: string;
  options: string[];
  duration: number;
}

export interface TriviaConfig {
  question: string;
  options: string[];
  correct_answer: string;
  duration: number;
}

export interface VvcConfig {
  question: string;
  options: string[];
  creator_answer: string;
  duration: number;
}

export type GameConfig = 
  | { type: 'poll'; config: PollConfig }
  | { type: 'trivia'; config: TriviaConfig }
  | { type: 'vvc'; config: VvcConfig };

export interface WSEvent<T = any> {
  v: number;
  type: string;
  room_id: string;
  payload: T;
}

export interface TipResponse {
  order_id: string;
  amount: number;
  currency: string;
}
