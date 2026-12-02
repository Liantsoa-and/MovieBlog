
import { ref } from 'vue';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';

import { auth } from '@/services/firebase';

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

  // Inscription
  const register = async (email: string, password: string) => {
    return await createUserWithEmailAndPassword(auth, email, password);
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
