<template>
  <ion-page>
    <ion-content class="register-content">
      <div class="register-container">

        <div class="logo">
          <h1>MovieBlog</h1>
          <p>Rejoignez notre communauté cinéma</p>
        </div>

        <div class="register-form">
          <h2>Créer un compte</h2>
          <p class="subtitle">Bienvenue dans l'univers MovieBlog !</p>

          <ion-item>
            <ion-input type="email" label="Adresse e-mail" label-placement="floating" v-model="email"
              placeholder="exemple@email.com"></ion-input>
          </ion-item>
          <ion-item>
  <ion-input
    type="text"
    label="Nom d'utilisateur"
    label-placement="floating"
    v-model="username"
    placeholder="exemple_username"
    :maxlength="30"
    autocapitalize="off"
    autocomplete="username"
  ></ion-input>
</ion-item>

          <ion-item>
            <ion-input :type="showPassword ? 'text' : 'password'" label="Mot de passe" label-placement="floating"
              v-model="password" placeholder="Votre mot de passe"></ion-input>
            <ion-button fill="clear" slot="end" type="button"
              :aria-label="showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
              @click="showPassword = !showPassword">
              <ion-icon slot="icon-only" :icon="showPassword ? eyeOff : eye" />
            </ion-button>
          </ion-item>

          <p class="error-message" v-if="errorMessage">
            {{ errorMessage }}
          </p>

          <ion-button expand="block" class="register-button" :disabled="isSubmitting" @click="handleRegister">
            {{ isSubmitting ? 'Création du compte...' : 'Créer mon compte' }}
          </ion-button>

          <p class="login-text">
            Déjà membre ?
            <a href="/login">Se connecter</a>
          </p>
        </div>

      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonPage,
  IonContent,
  IonItem,
  IonInput,
  IonButton,
  IonIcon
} from '@ionic/vue';

import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '@/composables/useAuth';
import { eye, eyeOff } from 'ionicons/icons';
import {
  normalizeUsername,
  validateUsername
} from '@/services/userService';

const router = useRouter();
const { register } = useAuth();

const email = ref('');
const username = ref('');
const password = ref('');

const errorMessage = ref('');
const isSubmitting = ref(false);
const showPassword = ref(false);

const handleRegister = async () => {
  errorMessage.value = '';

  const normalizedEmail = email.value.trim();
  const normalizedUsername = normalizeUsername(username.value);

  // Vérification des champs
  if (!normalizedEmail || !normalizedUsername || !password.value) {
    errorMessage.value = 'Veuillez remplir tous les champs.';
    return;
  }

  // Vérification du format du username
  if (!validateUsername(username.value.trim())) {
    errorMessage.value =
      'Le username doit contenir entre 1 et 30 caractères : lettres, chiffres, points ou underscores.';
    return;
  }

  // Vérification du mot de passe
  if (password.value.length < 6) {
    errorMessage.value =
      'Le mot de passe doit contenir au moins 6 caractères.';
    return;
  }

  isSubmitting.value = true;

  try {
    // Création du compte et du profil Firestore
    await register(
      normalizedEmail,
      password.value,
      normalizedUsername
    );

    await router.push('/home');

  } catch (error: unknown) {
    const firebaseError = error as {
      code?: string;
      message?: string;
    };

    if (firebaseError.code === 'auth/invalid-email') {
      errorMessage.value = 'Adresse e-mail invalide.';

    } else if (firebaseError.code === 'auth/email-already-in-use') {
      errorMessage.value =
        'Un compte existe déjà avec cette adresse e-mail.';

    } else if (firebaseError.code === 'auth/weak-password') {
      errorMessage.value = 'Le mot de passe est trop faible.';

    } else if (firebaseError.message?.includes('username est déjà utilisé')) {
      errorMessage.value = 'Ce nom d’utilisateur est déjà pris.';

    } else if (firebaseError.message?.includes('username')) {
      errorMessage.value = firebaseError.message;

    } else {
      errorMessage.value =
        'La création du compte a échoué. Veuillez réessayer.';
    }

  } finally {
    isSubmitting.value = false;
  }
};
</script>

<style scoped>
.error-message {
  color: #ff6b6b;
  margin: 12px 4px;
  font-size: 14px;
}

.register-content {
  --background: #121212;
}

.register-container {
  max-width: 450px;
  margin: auto;
  padding: 35px 24px;
}

.logo {
  text-align: center;
  margin-bottom: 35px;
}

.logo h1 {
  color: #e50914;
  font-size: 32px;
  font-weight: bold;
}

.logo p,
.subtitle {
  color: #aaaaaa;
}

.register-form h2 {
  color: white;
  font-size: 26px;
}

.register-form ion-item {
  --background: #222222;
  --color: white;
  --border-color: #444444;
  margin-bottom: 16px;
  border-radius: 8px;
}

.register-form ion-item ion-button {
  --color: #aaaaaa;
  margin-top: 12px;
}

.register-button {
  --background: #e50914;
  margin-top: 25px;
  height: 48px;
}

.login-text {
  text-align: center;
  color: #aaaaaa;
  margin-top: 25px;
}

.login-text a {
  color: #e50914;
  text-decoration: none;
}
</style>