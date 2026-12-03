import type { Timestamp } from 'firebase/firestore';

export interface Experience {
  id: string;
  authorUid: string;
  title: string;
  content: string;
  rating: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface ExperienceInput {
  title: string;
  content: string;
  rating: number;
}
