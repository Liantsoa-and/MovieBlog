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

// Récupère les dernières notifications.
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

// Écoute les notifications en temps réel.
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
      const notifications = snapshot.docs.map((item) => ({
        id: item.id,
        ...(item.data() as Omit<AppNotification, 'id'>),
      }));

      callback(notifications);
    },
    (error) => {
      onError?.(error);
    }
  );
}

// Écoute le nombre de notifications non lues.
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
    (snapshot) => {
      callback(snapshot.size);
    },
    (error) => {
      onError?.(error);
    }
  );
}

// Marque une notification comme lue.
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

// Marque toutes les notifications comme lues.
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

  const batch = writeBatch(db);

  snapshot.docs.forEach((item) => {
    batch.update(item.ref, {
      isRead: true,
      readAt: serverTimestamp(),
    });
  });

  await batch.commit();
}
