
import { FunctionsHttpError } from '@supabase/supabase-js';
import { auth } from './firebase';
import { supabase } from './supabase';

export interface MovieSearchResult {
  id: number;
  title: string;
  originalTitle: string;
  overview: string;
  releaseDate: string;
  posterPath: string | null;
  backdropPath: string | null;
  posterUrl: string | null;
  backdropUrl: string | null;
  genreIds: number[];
  originalLanguage: string;
  voteAverage: number;
}

interface MovieSearchResponse {
  results: MovieSearchResult[];
  totalResults: number;
}

export async function searchMovies(
  searchTerm: string
): Promise<MovieSearchResult[]> {
  const query = searchTerm.trim();

  if (query.length < 2) return [];

  if (query.length > 100) {
    throw new Error('La recherche est trop longue.');
  }

  if (!auth.currentUser) {
    throw new Error('Tu dois être connecté pour rechercher un film.');
  }

  const { data, error } = await supabase.functions.invoke<MovieSearchResponse>(
    'search-movies',
    {
      body: { query },
    }
  );

  if (error) {
    console.error('Erreur recherche films :', error);

    if (error instanceof FunctionsHttpError) {
      try {
        const response = await error.context.clone().json();
        console.error('Réponse HTTP Supabase :', response);
      } catch {
        console.error('Impossible de lire le corps de la réponse HTTP.');
      }
    }

    throw new Error(
      'Impossible de rechercher les films. Vérifie ta connexion et réessaie.'
    );
  }

  if (!data || !Array.isArray(data.results)) {
    throw new Error('La réponse du service de recherche est invalide.');
  }

  return data.results;
}
