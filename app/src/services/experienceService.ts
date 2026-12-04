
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
  writeBatch,
  type QueryDocumentSnapshot,
  type DocumentData,
} from 'firebase/firestore';

import { auth, db } from './firebase';
import type { Experience, ExperienceInput } from '@/types/experience';

const EXPERIENCES = 'experiences';
const PAGE_SIZE = 10;
const NOTIFICATION_BATCH_SIZE = 450;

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

  if (
    input.tmdbId !== undefined &&
    (!Number.isInteger(input.tmdbId) || input.tmdbId <= 0)
  ) {
    throw new Error('Identifiant du film invalide.');
  }
}

// Extrait uniquement les métadonnées réellement fournies.
function getMovieMetadata(input: ExperienceInput) {
  return {
    ...(input.tmdbId !== undefined && { tmdbId: input.tmdbId }),
    ...(input.originalTitle !== undefined && {
      originalTitle: input.originalTitle,
    }),
    ...(input.overview !== undefined && { overview: input.overview }),
    ...(input.releaseDate !== undefined && {
      releaseDate: input.releaseDate,
    }),
    ...(input.posterPath !== undefined && {
      posterPath: input.posterPath,
    }),
    ...(input.backdropPath !== undefined && {
      backdropPath: input.backdropPath,
    }),
    ...(input.posterUrl !== undefined && { posterUrl: input.posterUrl }),
    ...(input.backdropUrl !== undefined && {
      backdropUrl: input.backdropUrl,
    }),
    ...(input.genreIds !== undefined && { genreIds: input.genreIds }),
    ...(input.originalLanguage !== undefined && {
      originalLanguage: input.originalLanguage,
    }),
    ...(input.voteAverage !== undefined && {
      voteAverage: input.voteAverage,
    }),
  };
}

// Notifie tous les abonnés de l'auteur d'une nouvelle expérience.
async function notifyFollowers(
  authorUid: string,
  experienceId: string,
  experienceTitle: string
): Promise<void> {
  const followersRef = collection(
    db,
    'users',
    authorUid,
    'followers'
  );

  const followersSnapshot = await getDocs(followersRef);

  if (followersSnapshot.empty) {
    return;
  }

  const followers = followersSnapshot.docs;

  for (
    let i = 0;
    i < followers.length;
    i += NOTIFICATION_BATCH_SIZE
  ) {
    const batch = writeBatch(db);

    const currentBatch = followers.slice(
      i,
      i + NOTIFICATION_BATCH_SIZE
    );

    currentBatch.forEach((follower) => {
      const followerUid = follower.id;

      const notificationRef = doc(
        db,
        'users',
        followerUid,
        'notifications',
        experienceId
      );

      batch.set(notificationRef, {
        type: 'new_experience',
        senderUid: authorUid,
        experienceId,
        experienceTitle,
        isRead: false,
        createdAt: serverTimestamp(),
      });
    });

    await batch.commit();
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
    ...getMovieMetadata(input),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // La publication est déjà enregistrée.
  // Une erreur de notification ne doit pas faire croire
  // à l'utilisateur que sa publication a échoué.
  try {
    await notifyFollowers(
      user.uid,
      result.id,
      input.title.trim()
    );
  } catch (error) {
    console.error(
      'Erreur lors de la création des notifications :',
      error
    );
  }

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
    ...getMovieMetadata(input),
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
