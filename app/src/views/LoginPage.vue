
<template>
  <ion-page>
    <ion-content class="login-content">
      <div class="login-container">

        <div class="login-form">
          <div class="brand-lockup"><span class="brand-mark" aria-hidden="true">M</span><span>MovieBlog</span></div>
          <p class="form-kicker">Le ciné-club de tous les jours</p>
          <h1>Chaque film laisse une trace.</h1>
          <p class="subtitle">Retrouve ta communauté et raconte les films qui t’accompagnent.</p>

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
  --background: #111114;
  --background: radial-gradient(ellipse at 80% 12%, rgba(196, 61, 79, 0.13), transparent 34%), #111114;
}

.login-container {
  display: flex;
  min-height: 100%;
  max-width: 1040px;
  align-items: center;
  margin: auto;
  padding: 56px 30px;
}

.login-form {
  width: min(100%, 450px);
  margin-left: auto;
  padding: clamp(27px, 5vw, 46px);
  border: 1px solid rgba(244, 241, 237, 0.12);
  border-radius: 23px;
  background: rgba(29, 29, 35, 0.94);
  box-shadow: 0 25px 75px rgba(0, 0, 0, 0.28);
}

.brand-lockup { display: flex; align-items: center; gap: 11px; margin-bottom: 40px; color: var(--color-text-secondary); font-size: 13px; font-weight: 600; }
.brand-mark { display: grid; width: 36px; height: 36px; place-items: center; border: 1px solid rgba(196, 61, 79, 0.7); border-radius: 11px 11px 11px 2px; color: var(--color-primary-hover); font-family: var(--font-display); font-size: 22px; }
.form-kicker { margin-bottom: 8px; color: var(--color-primary-hover); font-size: 13px; }
.login-form h1 { max-width: 345px; margin-bottom: 10px; color: var(--color-text); font-size: 38px; line-height: 1.08; }
.subtitle { margin-bottom: 28px; color: var(--color-text-secondary); font-size: 14px; line-height: 1.65; }
.login-form ion-item {
  --background: #151519;
  --color: var(--color-text);
  --border-color: var(--color-border);
  --highlight-color-focused: var(--color-primary);
  margin: 0 0 12px;
  border: 1px solid rgba(244, 241, 237, 0.08);
  border-radius: var(--radius-sm);
}

.login-button {
  --background: var(--color-primary);
  --color: #ffffff;
  --border-radius: 11px;
  margin-top: 18px;
  height: 50px;
  font-weight: 700;
}

.register-text {
  text-align: center;
  color: var(--color-text-secondary);
  margin-top: 23px;
}

.register-text a {
  color: var(--color-primary-hover);
  text-decoration: none;
}

@media (max-width: 640px) { .login-container { padding: 26px 17px; } .login-form { margin: auto; padding: 28px 23px; } .brand-lockup { margin-bottom: 32px; } .login-form h1 { font-size: 34px; } }
</style>
