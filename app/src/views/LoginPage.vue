
<template>
  <ion-page>
    <ion-content class="login-content">
      <div class="login-container">

        <div class="logo">
          <h1>MovieBlog</h1>
          <p>Partagez vos expériences cinéma</p>
        </div>

        <div class="login-form">
          <h2>Connexion</h2>
          <p class="subtitle">Bienvenue sur MovieBlog !</p>

          <ion-item>
            <ion-input
              v-model="email"
              type="email"
              label="Adresse e-mail"
              label-placement="floating"
              placeholder="exemple@email.com"
            ></ion-input>
          </ion-item>

          <ion-item>
            <ion-input
              v-model="password"
              type="password"
              label="Mot de passe"
              label-placement="floating"
              placeholder="Votre mot de passe"
            ></ion-input>
          </ion-item>

          <p class="error-message" v-if="errorMessage">
            {{ errorMessage }}
          </p>

          <ion-button expand="block" class="login-button" :disabled="isSubmitting" @click="handleLogin">
            {{ isSubmitting ? 'Connexion...' : 'Se connecter' }}
          </ion-button>

          <p class="register-text">
            Pas encore de compte ?
            <a href="/register">S'inscrire</a>
          </p>
        </div>

      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent, IonItem, IonInput, IonButton } from '@ionic/vue';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '@/composables/useAuth';

const router = useRouter();
const { login } = useAuth();

const email = ref('');
const password = ref('');
const errorMessage = ref('');
const isSubmitting = ref(false);

const handleLogin = async () => {
  errorMessage.value = '';

  if (!email.value.trim() || !password.value) {
    errorMessage.value = 'Veuillez saisir votre e-mail et votre mot de passe.';
    return;
  }

  isSubmitting.value = true;
  try {
    await login(email.value.trim(), password.value);
    await router.push('/home');
  } catch (error: unknown) {
    const code = (error as { code?: string }).code;

    if (code === 'auth/invalid-email') {
      errorMessage.value = 'Adresse e-mail invalide.';
    } else if (
      code === 'auth/invalid-credential' ||
      code === 'auth/user-not-found' ||
      code === 'auth/wrong-password'
    ) {
      errorMessage.value = 'E-mail ou mot de passe incorrect.';
    } else {
      errorMessage.value = 'La connexion a échoué. Veuillez réessayer.';
    }
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<style scoped>
.login-content {
  --background: #121212;
}

.login-container {
  max-width: 450px;
  margin: auto;
  padding: 60px 24px;
}

.logo {
  text-align: center;
  margin-bottom: 60px;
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

.login-form h2 {
  color: white;
  font-size: 26px;
}

.login-form ion-item {
  --background: #222222;
  --color: white;
  --border-color: #444444;
  margin-bottom: 20px;
  border-radius: 8px;
}

.login-button {
  --background: #e50914;
  margin-top: 30px;
  height: 48px;
}

.register-text {
  text-align: center;
  color: #aaaaaa;
  margin-top: 25px;
}

.register-text a {
  color: #e50914;
  text-decoration: none;
}
</style>
