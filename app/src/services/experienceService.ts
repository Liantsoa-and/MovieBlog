
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  startAfter,
  updateDoc,
  where,
  type QueryDocumentSnapshot,
  type DocumentData,
} from 'firebase/firestore';

import { auth, db } from './firebase';
import type { Experience, ExperienceInput } from '@/types/experience';

const EXPERIENCES = 'experiences';
const PAGE_SIZE = 10;

function validate(input: ExperienceInput): void {
  const title = input.title.trim();
  const content = input.content.trim();

  if (!title) {
    throw new Error('Le titre du film est obligatoire.');
  }

  if (title.length > 200) {
    throw new Error('Le titre ne peut pas dépasser 200 caractères.');
  }

  if (!content) {
    throw new Error('Le texte de l’expérience est obligatoire.');
  }

  if (content.length > 10000) {
    throw new Error('Le texte ne peut pas dépasser 10 000 caractères.');
  }

  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    throw new Error('La note doit être comprise entre 1 et 5.');
  }
}

export async function createExperience(
  input: ExperienceInput
): Promise<string> {
  const user = auth.currentUser;

  if (!user) {
    throw new Error('Connecte-toi pour publier une expérience.');
  }

  validate(input);

  const result = await addDoc(collection(db, EXPERIENCES), {
    authorUid: user.uid,
    title: input.title.trim(),
    content: input.content.trim(),
    rating: input.rating,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return result.id;
}

export async function updateExperience(
  id: string,
  input: ExperienceInput
): Promise<void> {
  const user = auth.currentUser;

  if (!user) {
    throw new Error('Connecte-toi pour modifier une expérience.');
  }

  validate(input);

  const experienceRef = doc(db, EXPERIENCES, id);
  const existing = await getDoc(experienceRef);

  if (!existing.exists() || existing.data().authorUid !== user.uid) {
    throw new Error('Expérience introuvable ou non modifiable.');
  }

  await updateDoc(experienceRef, {
    title: input.title.trim(),
    content: input.content.trim(),
    rating: input.rating,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteExperience(id: string): Promise<void> {
  const user = auth.currentUser;

  if (!user) {
    throw new Error('Connecte-toi pour supprimer une expérience.');
  }

  const experienceRef = doc(db, EXPERIENCES, id);
  const existing = await getDoc(experienceRef);

  if (!existing.exists() || existing.data().authorUid !== user.uid) {
    throw new Error('Expérience introuvable ou non supprimable.');
  }

  await deleteDoc(experienceRef);
}

export interface ExperiencePage {
  items: Experience[];
  cursor: QueryDocumentSnapshot<DocumentData> | null;
  hasMore: boolean;
}

export async function getUserExperiences(
  uid: string,
  cursor: QueryDocumentSnapshot<DocumentData> | null = null
): Promise<ExperiencePage> {
  const constraints = [
    where('authorUid', '==', uid),
    orderBy('createdAt', 'desc'),
    ...(cursor ? [startAfter(cursor)] : []),
    limit(PAGE_SIZE),
  ];

  const snapshot = await getDocs(
    query(collection(db, EXPERIENCES), ...constraints)
  );

  return {
    items: snapshot.docs.map((item) => ({
      id: item.id,
      ...(item.data() as Omit<Experience, 'id'>),
    })),
    cursor: snapshot.docs.at(-1) ?? null,
    hasMore: snapshot.size === PAGE_SIZE,
  };
}

// Retourne le nombre total d'expériences d'un utilisateur.
export async function getUserExperienceCount(uid: string): Promise<number> {
  const experiencesQuery = query(
    collection(db, EXPERIENCES),
    where('authorUid', '==', uid)
  );

  const snapshot = await getCountFromServer(experiencesQuery);

  return snapshot.data().count;
}


// Récupère les expériences récentes de tous les utilisateurs.
export async function getRecentExperiences(
  cursor: QueryDocumentSnapshot<DocumentData> | null = null
): Promise<ExperiencePage> {
  const constraints = [
    orderBy('createdAt', 'desc'),
    ...(cursor ? [startAfter(cursor)] : []),
    limit(PAGE_SIZE),
  ];

  const snapshot = await getDocs(
    query(collection(db, EXPERIENCES), ...constraints)
  );

  return {
    items: snapshot.docs.map((item) => ({
      id: item.id,
      ...(item.data() as Omit<Experience, 'id'>),
    })),
    cursor: snapshot.docs.at(-1) ?? null,
    hasMore: snapshot.size === PAGE_SIZE,
  };
}
