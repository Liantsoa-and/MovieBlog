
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
              type="email"
              label="Adresse e-mail"
              label-placement="floating"
              placeholder="exemple@email.com"
            ></ion-input>
          </ion-item>

          <ion-item>
            <ion-input
              type="password"
              label="Mot de passe"
              label-placement="floating"
              placeholder="Votre mot de passe"
            ></ion-input>
          </ion-item>

          <ion-button expand="block" class="login-button">
            Se connecter
          </ion-button>

          <p class="register-text">
            Pas encore de compte ?
            <a href="#">S'inscrire</a>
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
  IonButton
} from '@ionic/vue';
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
