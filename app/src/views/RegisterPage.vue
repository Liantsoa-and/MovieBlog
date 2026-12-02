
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
            <ion-input
              type="text"
              label="Nom d'utilisateur"
              label-placement="floating"
              placeholder="Votre nom"
            ></ion-input>
          </ion-item>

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

          <ion-item>
            <ion-input
              type="password"
              label="Confirmer le mot de passe"
              label-placement="floating"
              placeholder="Répétez votre mot de passe"
            ></ion-input>
          </ion-item>

          <ion-button expand="block" class="register-button">
            Créer mon compte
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
  IonButton
} from '@ionic/vue';
</script>

<style scoped>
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

