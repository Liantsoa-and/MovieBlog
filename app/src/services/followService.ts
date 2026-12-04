
import {
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';

import { auth, db } from './firebase';
import type { Follow } from '@/types/follow';

function requireUid(): string {
  const uid = auth.currentUser?.uid;

  if (!uid) {
    throw new Error('Connecte-toi pour gérer les abonnements.');
  }

  return uid;
}

export async function isFollowing(targetUid: string): Promise<boolean> {
  const uid = requireUid();

  if (uid === targetUid) {
    return false;
  }

  const followingRef = doc(db, 'users', uid, 'following', targetUid);

  return (await getDoc(followingRef)).exists();
}

export async function followUser(targetUid: string): Promise<void> {
  const uid = requireUid();

  if (uid === targetUid) {
    throw new Error('Tu ne peux pas suivre ton propre profil.');
  }

  const followingRef = doc(db, 'users', uid, 'following', targetUid);
  const followerRef = doc(db, 'users', targetUid, 'followers', uid);

  // Identifiant unique pour cette opération.
  // Il reste identique si Firestore relance la transaction.
  const notificationRef = doc(
    collection(db, 'users', targetUid, 'notifications')
  );

  await runTransaction(db, async (transaction) => {
    const existing = await transaction.get(followingRef);

    // Ne pas créer une deuxième notification si déjà abonné.
    if (existing.exists()) {
      return;
    }

    const targetProfile = await transaction.get(
      doc(db, 'users', targetUid)
    );

    if (!targetProfile.exists()) {
      throw new Error('Cet utilisateur n’existe pas.');
    }

    // Création de la relation following.
    transaction.set(followingRef, {
      uid: targetUid,
      createdAt: serverTimestamp(),
    });

    // Création de la relation followers.
    transaction.set(followerRef, {
      uid,
      createdAt: serverTimestamp(),
    });

    // Notification du nouvel abonné.
    transaction.set(notificationRef, {
      type: 'new_follower',
      senderUid: uid,
      isRead: false,
      createdAt: serverTimestamp(),
    });
  });
}

export async function unfollowUser(targetUid: string): Promise<void> {
  const uid = requireUid();

  if (uid === targetUid) {
    throw new Error('Action invalide.');
  }

  await runTransaction(db, async (transaction) => {
    transaction.delete(
      doc(db, 'users', uid, 'following', targetUid)
    );

    transaction.delete(
      doc(db, 'users', targetUid, 'followers', uid)
    );
  });
}

export async function listFollows(
  uid: string,
  relation: 'followers' | 'following'
): Promise<Follow[]> {
  const followsQuery = query(
    collection(db, 'users', uid, relation),
    orderBy('createdAt', 'desc'),
    limit(100)
  );

  const snapshot = await getDocs(followsQuery);

  return snapshot.docs.map((item) => item.data() as Follow);
}

export async function getFollowCounts(
  uid: string
): Promise<{ followerCount: number; followingCount: number }> {
  const followersQuery = collection(
    db,
    'users',
    uid,
    'followers'
  );

  const followingQuery = collection(
    db,
    'users',
    uid,
    'following'
  );

  const [followers, following] = await Promise.all([
    getCountFromServer(followersQuery),
    getCountFromServer(followingQuery),
  ]);

  return {
    followerCount: followers.data().count,
    followingCount: following.data().count,
  };
}
