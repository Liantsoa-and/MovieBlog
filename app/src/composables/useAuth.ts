
import { ref } from 'vue';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  deleteUser,
  type User,
} from 'firebase/auth';

import { auth } from '@/services/firebase';
import { createUserProfile } from '@/services/userService';

// Utilisateur actuellement connecté
const currentUser = ref<User | null>(auth.currentUser);

// État du chargement initial de la session
const loading = ref(true);

// Observer les changements d'authentification
onAuthStateChanged(auth, (user) => {
  currentUser.value = user;
  loading.value = false;
});

export function useAuth() {

  // Inscription avec création du profil Firestore
  const register = async (
    email: string,
    password: string,
    username: string
  ) => {
    // 1. Création du compte Firebase Authentication
    const credential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    try {
      // 2. Création du profil public et réservation du username
      await createUserProfile(
        credential.user.uid,
        username,
        username
      );

      return credential;

    } catch (error) {
      // 3. Tentative de suppression du compte Auth
      // si la création du profil échoue
      try {
        await deleteUser(credential.user);
      } catch (cleanupError) {
        console.error(
          'Impossible de supprimer le compte incomplet :',
          cleanupError
        );
      }

      throw error;
    }
  };

  // Connexion
  const login = async (email: string, password: string) => {
    return await signInWithEmailAndPassword(auth, email, password);
  };

  // Déconnexion
  const logout = async () => {
    return await signOut(auth);
  };

  return {
    currentUser,
    loading,
    register,
    login,
    logout,
  };
}
