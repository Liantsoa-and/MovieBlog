import type { Timestamp } from 'firebase/firestore';

export interface Follow {
  uid: string;
  createdAt: Timestamp;
}

export interface ProfileStatistics {
  experienceCount: number;
  followerCount: number;
  followingCount: number;
}
