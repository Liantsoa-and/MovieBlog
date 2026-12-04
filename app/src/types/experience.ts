
import type { Timestamp } from 'firebase/firestore';

export interface Experience {
  id: string;
  authorUid: string;

  // Informations principales
  title: string;
  content: string;
  rating: number;

  // Métadonnées du film provenant de TMDB
  tmdbId?: number;
  originalTitle?: string;
  overview?: string;
  releaseDate?: string;
  posterPath?: string | null;
  backdropPath?: string | null;
  posterUrl?: string | null;
  backdropUrl?: string | null;
  genreIds?: number[];
  originalLanguage?: string;
  voteAverage?: number;

  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface ExperienceInput {
  title: string;
  content: string;
  rating: number;

  // Facultatifs pour conserver la compatibilité
  // avec les anciennes expériences et les modifications.
  tmdbId?: number;
  originalTitle?: string;
  overview?: string;
  releaseDate?: string;
  posterPath?: string | null;
  backdropPath?: string | null;
  posterUrl?: string | null;
  backdropUrl?: string | null;
  genreIds?: number[];
  originalLanguage?: string;
  voteAverage?: number;
}
