export type Gender = 'male' | 'female' | 'other';
export type Preference = 'male' | 'female' | 'everyone';

export interface UserRow {
  id: number;
  email: string;
  password_hash: string;
  name: string;
  birth_date: string;
  gender: Gender;
  interested_in: Preference;
  bio: string;
  city: string;
  photo_url: string;
  created_at: string;
}

export interface PublicProfile {
  id: number;
  name: string;
  age: number;
  gender: Gender;
  bio: string;
  city: string;
  photoUrl: string;
}

export interface MatchRow {
  id: number;
  user_a: number;
  user_b: number;
  created_at: string;
}

export interface MessageRow {
  id: number;
  match_id: number;
  sender_id: number;
  body: string;
  created_at: string;
}
