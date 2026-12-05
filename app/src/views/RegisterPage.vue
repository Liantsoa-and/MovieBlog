<template>
  <ion-page>
    <ion-content class="register-content">
      <div class="register-container">

        <div class="register-form">
          <div class="brand-lockup"><span class="brand-mark" aria-hidden="true">M</span><span>MovieBlog</span></div>
          <p class="form-kicker">Prends place</p>
          <h1>Le générique commence ici.</h1>
          <p class="subtitle">Rejoins les cinéphiles qui aiment raconter ce qu’un film leur fait.</p>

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
  color: var(--color-danger);
  margin: 12px 4px;
  font-size: 14px;
}

.register-content {
  --background: #111114;
  --background: radial-gradient(ellipse at 18% 10%, rgba(196, 61, 79, 0.13), transparent 35%), #111114;
}

.register-container {
  display: flex;
  min-height: 100%;
  max-width: 1040px;
  align-items: center;
  margin: auto;
  padding: 42px 30px;
}

.register-form {
  width: min(100%, 470px);
  margin-right: auto;
  padding: clamp(27px, 5vw, 43px);
  border: 1px solid rgba(244, 241, 237, 0.12);
  border-radius: 23px;
  background: rgba(29, 29, 35, 0.94);
  box-shadow: 0 25px 75px rgba(0, 0, 0, 0.28);
}

.brand-lockup { display: flex; align-items: center; gap: 11px; margin-bottom: 30px; color: var(--color-text-secondary); font-size: 13px; font-weight: 600; }
.brand-mark { display: grid; width: 36px; height: 36px; place-items: center; border: 1px solid rgba(196, 61, 79, 0.7); border-radius: 11px 11px 11px 2px; color: var(--color-primary-hover); font-family: var(--font-display); font-size: 22px; }
.form-kicker { margin-bottom: 8px; color: var(--color-primary-hover); font-size: 13px; }
.register-form h1 { max-width: 360px; margin-bottom: 9px; color: var(--color-text); font-size: 36px; line-height: 1.08; }
.subtitle { margin-bottom: 23px; color: var(--color-text-secondary); font-size: 14px; line-height: 1.6; }
.register-form ion-item {
  --background: #151519;
  --color: var(--color-text);
  --border-color: var(--color-border);
  --highlight-color-focused: var(--color-primary);
  margin: 0 0 11px;
  border: 1px solid rgba(244, 241, 237, 0.08);
  border-radius: var(--radius-sm);
}

.register-form ion-item ion-button {
  --color: var(--color-text-secondary);
  margin-top: 12px;
}

.register-button {
  --background: var(--color-primary);
  --color: #ffffff;
  --border-radius: 11px;
  margin-top: 18px;
  height: 50px;
  font-weight: 700;
}

.login-text {
  text-align: center;
  color: var(--color-text-secondary);
  margin-top: 25px;
}

.login-text a {
  color: var(--color-primary-hover);
  text-decoration: none;
}

@media (max-width: 640px) { .register-container { padding: 22px 17px; } .register-form { margin: auto; padding: 27px 22px; } .register-form h1 { font-size: 33px; } }
</style>
