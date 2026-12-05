
<template>
  <ion-page>
    <ion-content :fullscreen="true" class="follow-content">
      <main class="follow-container">
        <header class="follow-header">
          <button class="back-button" type="button" @click="goBack">
            ← Retour
          </button>

          <h1>{{ pageTitle }}</h1>

          <p v-if="profile">
            @{{ profile.username }}
          </p>
        </header>

        <div v-if="isLoading" class="follow-state" role="status">
          Chargement...
        </div>

        <div v-else-if="errorMessage" class="follow-state error-message" role="alert">
          {{ errorMessage }}
        </div>

        <div v-else-if="users.length === 0" class="follow-state">
          <h2>{{ emptyMessage }}</h2>
          <p>Cette liste apparaîtra ici lorsqu'il y aura des utilisateurs.</p>
        </div>

        <section v-else class="follow-list">
          <button
            v-for="user in users"
            :key="user.uid"
            class="user-item"
            type="button"
            @click="openProfile(user.username)"
          >
            <div class="user-avatar">
              <img
                v-if="user.avatarUrl"
                :src="user.avatarUrl"
                :alt="`Avatar de ${user.displayName}`"
              />
              <span v-else>
                {{ user.displayName.charAt(0).toUpperCase() || '?' }}
              </span>
            </div>

            <div class="user-info">
              <strong>{{ user.displayName }}</strong>
              <span>@{{ user.username }}</span>
            </div>

            <span class="user-arrow">›</span>
          </button>
        </section>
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

import {
  getUserProfileByUid,
  getUserProfileByUsername,
} from '@/services/userService';

import { listFollows } from '@/services/followService';

import type { UserSearchResult } from '@/types/user';

const route = useRoute();
const router = useRouter();

const profile = ref<UserSearchResult | null>(null);
const users = ref<UserSearchResult[]>([]);

const isLoading = ref(true);
const errorMessage = ref('');

const relation = computed<'followers' | 'following'>(() =>
  route.name === 'Followers' ? 'followers' : 'following'
);

const pageTitle = computed(() =>
  relation.value === 'followers' ? 'Abonnés' : 'Abonnements'
);

const emptyMessage = computed(() =>
  relation.value === 'followers'
    ? 'Aucun abonné pour le moment'
    : 'Aucun abonnement pour le moment'
);

let requestId = 0;

async function loadList(username: string): Promise<void> {
  const currentRequest = ++requestId;

  isLoading.value = true;
  errorMessage.value = '';
  profile.value = null;
  users.value = [];

  try {
    const loadedProfile = await getUserProfileByUsername(username);

    if (currentRequest !== requestId) return;

    if (!loadedProfile) {
      errorMessage.value = 'Ce profil est introuvable.';
      return;
    }

    profile.value = loadedProfile;

    const follows = await listFollows(
      loadedProfile.uid,
      relation.value
    );

    if (currentRequest !== requestId) return;

    const loadedUsers = await Promise.all(
      follows.map((follow) => getUserProfileByUid(follow.uid))
    );

    if (currentRequest !== requestId) return;

    users.value = loadedUsers.filter(
      (user): user is UserSearchResult => user !== null
    );
  } catch (cause) {
    console.error('Erreur de chargement des abonnements :', cause);

    if (currentRequest === requestId) {
      errorMessage.value =
        cause instanceof Error
          ? cause.message
          : 'Impossible de charger cette liste.';
    }
  } finally {
    if (currentRequest === requestId) {
      isLoading.value = false;
    }
  }
}

function openProfile(username: string): void {
  void router.push({
    name: 'Profile',
    params: { username },
  });
}

function goBack(): void {
  if (profile.value) {
    void router.push({
      name: 'Profile',
      params: { username: profile.value.username },
    });
  } else {
    router.back();
  }
}

watch(
  [() => route.params.username, relation],
  ([username]) => {
    const routeUsername = Array.isArray(username)
      ? username[0]
      : username;

    if (routeUsername) {
      void loadList(routeUsername);
    }
  },
  { immediate: true }
);
</script>

<style scoped>
.follow-content {
  --background: var(--color-background);
}

.follow-container {
  max-width: 720px;
  min-height: 100%;
  margin: 0 auto;
  padding: 36px 22px 130px;
}

.follow-header {
  margin-bottom: 24px;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(244, 241, 237, 0.1);
  text-align: left;
}

.back-button {
  display: block;
  margin-bottom: 18px;
  padding: 8px 0;
  border: 0;
  background: transparent;
  color: var(--color-primary);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.follow-header h1 {
  color: var(--color-text);
  font-size: clamp(31px, 6vw, 40px);
  font-weight: 800;
}

.follow-header p {
  margin-top: 5px;
  color: var(--color-text-secondary);
  font-size: 14px;
}

.follow-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.user-item {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 15px;
  padding: 14px 15px;
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  background: var(--color-surface);
  text-align: left;
  cursor: pointer;
}

.user-item:hover {
  background: var(--color-surface-hover);
  border-color: rgba(196, 61, 79, 0.38);
}

.user-avatar {
  display: grid;
  width: 48px;
  height: 48px;
  flex: 0 0 48px;
  place-items: center;
  overflow: hidden;
  border-radius: 50%;
  background: var(--color-surface-hover);
  color: var(--color-text);
  font-size: 20px;
  font-weight: 700;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-info {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 4px;
}

.user-info strong {
  overflow: hidden;
  color: var(--color-text);
  font-size: 14px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-info span {
  color: var(--color-text-secondary);
  font-size: 13px;
}

.user-arrow {
  color: var(--color-text-secondary);
  font-size: 25px;
}

.follow-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 45px 15px;
  border: 1px solid rgba(244, 241, 237, 0.1);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  color: var(--color-text-secondary);
  text-align: center;
}

.follow-state h2 {
  color: var(--color-text);
  font-size: 17px;
}

.error-message {
  color: var(--color-danger);
}

@media (max-width: 520px) { .follow-container { padding: 30px 16px 124px; } }
</style>
