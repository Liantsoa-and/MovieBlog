import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';

import { auth, db } from './firebase';
import type { AppNotification } from '@/types/notification';

const PAGE_SIZE = 50;
const BATCH_SIZE = 450;

function requireUid(): string {
  const uid = auth.currentUser?.uid;

  if (!uid) {
    throw new Error('Connecte-toi pour consulter tes notifications.');
  }

  return uid;
}

function getNotificationsRef(uid: string) {
  return collection(db, 'users', uid, 'notifications');
}

export async function getNotifications(): Promise<AppNotification[]> {
  const uid = requireUid();

  const notificationsQuery = query(
    getNotificationsRef(uid),
    orderBy('createdAt', 'desc'),
    limit(PAGE_SIZE)
  );

  const snapshot = await getDocs(notificationsQuery);

  return snapshot.docs.map((item) => ({
    id: item.id,
    ...(item.data() as Omit<AppNotification, 'id'>),
  }));
}

export function subscribeToNotifications(
  callback: (notifications: AppNotification[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const uid = requireUid();

  const notificationsQuery = query(
    getNotificationsRef(uid),
    orderBy('createdAt', 'desc'),
    limit(PAGE_SIZE)
  );

  return onSnapshot(
    notificationsQuery,
    (snapshot) => {
      callback(
        snapshot.docs.map((item) => ({
          id: item.id,
          ...(item.data() as Omit<AppNotification, 'id'>),
        }))
      );
    },
    (error) => onError?.(error)
  );
}

export function subscribeToUnreadCount(
  callback: (count: number) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const uid = requireUid();

  const unreadQuery = query(
    getNotificationsRef(uid),
    where('isRead', '==', false)
  );

  return onSnapshot(
    unreadQuery,
    (snapshot) => callback(snapshot.size),
    (error) => onError?.(error)
  );
}

export async function markNotificationAsRead(
  notificationId: string
): Promise<void> {
  const uid = requireUid();

  const notificationRef = doc(
    db,
    'users',
    uid,
    'notifications',
    notificationId
  );

  await updateDoc(notificationRef, {
    isRead: true,
    readAt: serverTimestamp(),
  });
}

export async function markAllNotificationsAsRead(): Promise<void> {
  const uid = requireUid();

  const unreadQuery = query(
    getNotificationsRef(uid),
    where('isRead', '==', false)
  );

  const snapshot = await getDocs(unreadQuery);

  if (snapshot.empty) {
    return;
  }

  // Firestore limite un batch à 500 opérations.
  // Nous utilisons 450 pour conserver une marge.
  for (
    let start = 0;
    start < snapshot.docs.length;
    start += BATCH_SIZE
  ) {
    const batch = writeBatch(db);

    const currentChunk = snapshot.docs.slice(
      start,
      start + BATCH_SIZE
    );

    currentChunk.forEach((item) => {
      batch.update(item.ref, {
        isRead: true,
        readAt: serverTimestamp(),
      });
    });

    await batch.commit();
  }
}
