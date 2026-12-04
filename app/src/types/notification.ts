import type { Timestamp } from 'firebase/firestore';

export type NotificationType =
  | 'new_follower'
  | 'new_experience';

export interface AppNotification {
  id: string;
  type: NotificationType;
  senderUid: string;
  experienceId?: string;
  experienceTitle?: string;
  isRead: boolean;
  createdAt: Timestamp;
  readAt?: Timestamp;
}
