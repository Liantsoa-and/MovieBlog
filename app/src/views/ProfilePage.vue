<template>
  <ion-page>
    <ion-content :fullscreen="true" class="profile-content">
      <main class="profile-container">
        <div v-if="isLoading" class="profile-state" role="status">
          Chargement du profil...
        </div>

        <div v-else-if="errorMessage" class="profile-state error-message" role="alert">
          <h1>Profil indisponible</h1>
          <p>{{ errorMessage }}</p>
        </div>

        <div v-else-if="!profile" class="profile-state">
          <h1>Profil introuvable</h1>
          <p>Ce profil n’existe pas ou n’est plus disponible.</p>
        </div>

        <template v-else>
          <header class="profile-header">
            <div class="profile-avatar" aria-label="Avatar">
              <img
                v-if="profile.avatarUrl && !avatarFailed"
                :src="profile.avatarUrl"
                :alt="`Avatar de ${profile.displayName}`"
                @error="avatarFailed = true"
              />
              <span v-else aria-hidden="true">{{ avatarInitial }}</span>
            </div>

            <p v-if="isOwner" class="profile-eyebrow">Mon profil</p>
            <h1>{{ profile.displayName }}</h1>
            <span class="profile-username">@{{ profile.username }}</span>
          </header>

          <section class="profile-experiences" aria-labelledby="experiences-title">
            <h2 id="experiences-title">Expériences</h2>
            <div class="empty-experiences">
              <span class="empty-icon" aria-hidden="true">🎬</span>
              <h3>Aucune expérience publiée</h3>
              <p>Les expériences de cinéma apparaîtront ici.</p>
            </div>
          </section>
        </template>
      </main>
    </ion-content>

    <BottomNavigation />
  </ion-page>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { IonContent, IonPage } from '@ionic/vue';
import { useRoute, useRouter } from 'vue-router';

import BottomNavigation from '@/components/layout/BottomNavigation.vue';
import { useAuth } from '@/composables/useAuth';
import { getUserProfileByUid, getUserProfileByUsername } from '@/services/userService';
import type { UserSearchResult } from '@/types/user';

const route = useRoute();
const router = useRouter();
const { currentUser } = useAuth();

const profile = ref<UserSearchResult | null>(null);
const isLoading = ref(true);
const errorMessage = ref('');
const avatarFailed = ref(false);

const isOwner = computed(() =>
  Boolean(profile.value && currentUser.value?.uid === profile.value.uid)
);

const avatarInitial = computed(() =>
  profile.value?.displayName.trim().charAt(0).toLocaleUpperCase() || '?'
);

let requestId = 0;

watch(
  [() => route.params.username, currentUser],
  async ([username]) => {
    const currentRequest = ++requestId;
    isLoading.value = true;
    errorMessage.value = '';
    profile.value = null;
    avatarFailed.value = false;

    try {
      const routeUsername = Array.isArray(username) ? username[0] : username;
      const loadedProfile = routeUsername
        ? await getUserProfileByUsername(routeUsername)
        : currentUser.value
          ? await getUserProfileByUid(currentUser.value.uid)
          : null;

      if (currentRequest === requestId) {
        profile.value = loadedProfile;

        if (!routeUsername && loadedProfile) {
          void router.replace({
            name: 'Profile',
            params: { username: loadedProfile.username },
          });
        }
      }
    } catch (error) {
      console.error('Erreur lors du chargement du profil :', error);
      if (currentRequest === requestId) {
        errorMessage.value =
          'Impossible de charger ce profil. Vérifie ta connexion et réessaie.';
      }
    } finally {
      if (currentRequest === requestId) {
        isLoading.value = false;
      }
    }
  },
  { immediate: true }
);
</script>

<style scoped>
.profile-content {
  --background: var(--color-background);
}

.profile-container {
  max-width: 620px;
  min-height: 100%;
  margin: 0 auto;
  padding: 32px 18px 110px;
}

.profile-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px 0 30px;
  border-bottom: 1px solid var(--color-border);
  text-align: center;
}

.profile-avatar {
  display: grid;
  width: 108px;
  height: 108px;
  place-items: center;
  overflow: hidden;
  border: 3px solid var(--color-primary);
  border-radius: 50%;
  background: var(--color-surface);
  color: var(--color-text);
  font-size: 40px;
  font-weight: 700;
}

.profile-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.profile-eyebrow {
  margin-top: 18px;
  color: var(--color-primary);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.profile-header h1 {
  margin-top: 16px;
  color: var(--color-text);
  font-size: 24px;
  font-weight: 700;
}

.profile-eyebrow + h1 {
  margin-top: 6px;
}

.profile-username {
  margin-top: 5px;
  color: var(--color-text-secondary);
  font-size: 14px;
}

.profile-experiences {
  margin-top: 28px;
}

.profile-experiences h2 {
  color: var(--color-text);
  font-size: 19px;
  font-weight: 700;
}

.empty-experiences,
.profile-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 42px 18px;
  color: var(--color-text-secondary);
  text-align: center;
}

.empty-icon {
  margin-bottom: 12px;
  font-size: 32px;
}

.empty-experiences h3,
.profile-state h1 {
  color: var(--color-text);
  font-size: 16px;
  font-weight: 700;
}

.empty-experiences p,
.profile-state p {
  margin-top: 7px;
  font-size: 14px;
  line-height: 1.5;
}

.error-message {
  color: #ffb4b4;
}
</style>
