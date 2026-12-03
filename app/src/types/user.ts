
import type { Timestamp } from 'firebase/firestore';

// Profil public d'un utilisateur
export interface UserProfile {
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio?: string;
  createdAt: Timestamp;
}

// Document de réservation d'un username
export interface UsernameReservation {
  uid: string;
}

// Profil utilisé dans les résultats de recherche
export interface UserSearchResult extends UserProfile {
  uid: string;
}

// Champs autorisés dans le formulaire de modification du profil.
export interface UserProfileUpdate {
  displayName: string;
  avatarUrl: string | null;
  bio: string;
}
