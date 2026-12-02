
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  startAt,
  endAt,
} from 'firebase/firestore';

import { db } from './firebase';
import type {
  UserProfile,
  UserSearchResult,
} from '../types/user';

// Nombre maximum de résultats par recherche
const SEARCH_LIMIT = 20;

// Vérifie et normalise le username
export function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

// Vérifie le format du username
export function validateUsername(username: string): boolean {
  return /^[a-zA-Z0-9._]{1,30}$/.test(username);
}

// Crée un profil et réserve son username
export async function createUserProfile(
  uid: string,
  username: string,
  displayName: string,
  avatarUrl: string | null = null
): Promise<void> {
  const normalizedUsername = normalizeUsername(username);

  if (!validateUsername(normalizedUsername)) {
    throw new Error(
      'Le username doit contenir entre 1 et 30 caractères : lettres, chiffres, points ou underscores.'
    );
  }

  if (!displayName.trim()) {
    throw new Error('Le nom affiché est obligatoire.');
  }

  const usernameRef = doc(db, 'usernames', normalizedUsername);
  const userRef = doc(db, 'users', uid);

  await runTransaction(db, async (transaction) => {
    const usernameDoc = await transaction.get(usernameRef);
    const userDoc = await transaction.get(userRef);

    if (usernameDoc.exists()) {
      throw new Error('Ce username est déjà utilisé.');
    }

    if (userDoc.exists()) {
      throw new Error('Ce profil utilisateur existe déjà.');
    }

    // Réservation du username
    transaction.set(usernameRef, {
      uid,
    });

    // Création du profil public
    transaction.set(userRef, {
      username: normalizedUsername,
      displayName: displayName.trim(),
      avatarUrl,
      createdAt: serverTimestamp(),
    });
  });
}

// Recherche les utilisateurs par préfixe de username
export async function searchUsers(
  searchTerm: string,
  currentUid?: string
): Promise<UserSearchResult[]> {
  const normalizedTerm = normalizeUsername(searchTerm);

  if (!normalizedTerm) {
    return [];
  }

  const usersRef = collection(db, 'users');

  const usersQuery = query(
    usersRef,
    orderBy('username'),
    startAt(normalizedTerm),
    endAt(normalizedTerm + '\uf8ff'),
    limit(SEARCH_LIMIT)
  );

  const snapshot = await getDocs(usersQuery);

  return snapshot.docs
    .filter((userDoc) => userDoc.id !== currentUid)
    .map((userDoc) => ({
      uid: userDoc.id,
      ...(userDoc.data() as UserProfile),
    }));
}

// Récupère un profil à partir de son username
export async function getUserProfileByUsername(
  username: string
): Promise<UserSearchResult | null> {
  const normalizedUsername = normalizeUsername(username);

  const usernameRef = doc(db, 'usernames', normalizedUsername);
  const usernameDoc = await getDoc(usernameRef);

  if (!usernameDoc.exists()) {
    return null;
  }

  const { uid } = usernameDoc.data() as { uid: string };

  const userRef = doc(db, 'users', uid);
  const userDoc = await getDoc(userRef);

  if (!userDoc.exists()) {
    return null;
  }

  return {
    uid: userDoc.id,
    ...(userDoc.data() as UserProfile),
  };
}

// Récupère un profil à partir de son UID Firebase
export async function getUserProfileByUid(
  uid: string
): Promise<UserSearchResult | null> {
  const userRef = doc(db, 'users', uid);
  const userDoc = await getDoc(userRef);

  if (!userDoc.exists()) {
    return null;
  }

  return {
    uid: userDoc.id,
    ...(userDoc.data() as UserProfile),
  };
}
