export type Gender = 'male' | 'female' | 'other';
export type Preference = 'male' | 'female' | 'everyone';

export interface Profile {
  id: number;
  name: string;
  age: number;
  gender: Gender;
  bio: string;
  city: string;
  photoUrl: string;
}

export interface MatchSummary {
  id: number;
  profile: Profile;
  lastMessage: string | null;
  lastMessageAt: string | null;
}

export interface ChatMessage {
  id: number;
  matchId?: number;
  senderId: number;
  body: string;
  createdAt: string;
}
