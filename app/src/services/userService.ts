
import {
  collection,
  doc,
  documentId,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  startAt,
  endAt,
  updateDoc,
  where,
} from 'firebase/firestore';

import { auth, db } from './firebase';
import type {
  UserProfile,
  UserProfileUpdate,
  UserSearchResult,
} from '../types/user';

// Nombre maximum de résultats par recherche
const SEARCH_LIMIT = 20;
const DISPLAY_NAME_MAX_LENGTH = 80;
const BIO_MAX_LENGTH = 500;
const SUPABASE_PUBLIC_AVATAR_URL = /^https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/v1\/object\/public\/avatars\/[^?#]+$/i;

// Vérifie et normalise le username
export function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

// Vérifie le format du username
export function validateUsername(username: string): boolean {
  return /^[a-zA-Z0-9._]{1,30}$/.test(username);
}

function normalizeAvatarUrl(avatarUrl: string | null): string | null {
  const normalizedUrl = avatarUrl?.trim() ?? '';

  if (!normalizedUrl) {
    return null;
  }

  if (normalizedUrl.length > 2048 || !SUPABASE_PUBLIC_AVATAR_URL.test(normalizedUrl)) {
    throw new Error('L’avatar doit être une URL publique valide du bucket Supabase avatars.');
  }

  return normalizedUrl;
}

// Met à jour uniquement les champs de profil autorisés par les règles Firestore.
export async function updateUserProfile(
  uid: string,
  updates: UserProfileUpdate
): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) {
    throw new Error('Tu ne peux modifier que ton propre profil.');
  }

  const displayName = updates.displayName.trim();
  if (!displayName) {
    throw new Error('Le nom affiché est obligatoire.');
  }
  if (displayName.length > DISPLAY_NAME_MAX_LENGTH) {
    throw new Error('Le nom affiché ne peut pas dépasser 80 caractères.');
  }

  const avatarUrl = normalizeAvatarUrl(updates.avatarUrl);
  const bio = updates.bio.trim();
  if (bio.length > BIO_MAX_LENGTH) {
    throw new Error('La bio ne peut pas dépasser 500 caractères.');
  }

  await updateDoc(doc(db, 'users', uid), {
    displayName,
    avatarUrl,
    bio,
  });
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

// Récupère plusieurs profils à partir de leurs UID.
export async function getUserProfilesByUids(
  uids: string[]
): Promise<UserSearchResult[]> {
  const uniqueUids = [...new Set(uids)].filter(Boolean);

  if (!uniqueUids.length) {
    return [];
  }

  const profiles: UserSearchResult[] = [];

  // Firestore limite les requêtes "in" à 30 valeurs.
  for (let i = 0; i < uniqueUids.length; i += 30) {
    const batch = uniqueUids.slice(i, i + 30);

    const usersQuery = query(
      collection(db, 'users'),
      where(documentId(), 'in', batch)
    );

    const snapshot = await getDocs(usersQuery);

    profiles.push(
      ...snapshot.docs.map((userDoc) => ({
        uid: userDoc.id,
        ...(userDoc.data() as UserProfile),
      }))
    );
  }

  return profiles;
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
