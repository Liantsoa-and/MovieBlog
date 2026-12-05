<template>
  <nav class="bottom-navigation" aria-label="Navigation principale">
    <a href="/home" class="nav-item" :class="{ 'is-active': isPathActive('/home') }" aria-label="Accueil" @click.prevent="navigateTo('/home')">
      <span class="nav-icon" aria-hidden="true">⌂</span>
      <span class="nav-label">Accueil</span>
    </a>

    <a href="/search" class="nav-item" :class="{ 'is-active': isPathActive('/search') }" aria-label="Recherche" @click.prevent="navigateTo('/search')">
      <span class="nav-icon" aria-hidden="true">⌕</span>
      <span class="nav-label">Recherche</span>
    </a>

    <a href="/publish" class="nav-item publish-item" :class="{ 'is-active': isPathActive('/publish') }" aria-label="Publier" @click.prevent="navigateTo('/publish')">
      <span class="publish-button" aria-hidden="true">+</span>
      <span class="nav-label">Publier</span>
    </a>

    <a href="/notifications" class="nav-item notification-nav-item" :class="{ 'is-active': isPathActive('/notifications') }" aria-label="Notifications" @click.prevent="navigateTo('/notifications')">
      <span class="notification-icon-wrapper">
        <span class="nav-icon" aria-hidden="true">♧</span>
        <span v-if="unreadCount > 0" class="notification-badge">
          {{ unreadCount > 99 ? '99+' : unreadCount }}
        </span>
      </span>
      <span class="nav-label">Notifications</span>
    </a>

    <a href="/profile" class="nav-item" :class="{ 'is-active': isPathActive('/profile') }" aria-label="Profil" @click.prevent="navigateTo('/profile')">
      <span class="nav-icon" aria-hidden="true">♙</span>
      <span class="nav-label">Profil</span>
    </a>

    <button type="button" class="nav-item nav-logout-button" :disabled="isLoggingOut" @click="handleLogout" aria-label="Quitter">
      <span class="nav-icon" aria-hidden="true">⎋</span>
      <span class="nav-label">{{ isLoggingOut ? '...' : 'Quitter' }}</span>
    </button>
  </nav>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { onAuthStateChanged } from 'firebase/auth';

import { useAuth } from '@/composables/useAuth';
import { auth } from '@/services/firebase';
import { subscribeToUnreadCount } from '@/services/notificationService';

const router = useRouter();
const route = useRoute();
const { logout } = useAuth();

const unreadCount = ref(0);
const isLoggingOut = ref(false);

function isPathActive(path: string): boolean {
  return route.path === path;
}

function navigateTo(path: string): void {
  if (route.path !== path) {
    void router.replace(path);
  }
}

async function handleLogout(): Promise<void> {
  if (isLoggingOut.value) return;

  isLoggingOut.value = true;

  try {
    await logout();
    await router.replace('/login');
  } catch (error) {
    console.error('Erreur lors de la déconnexion :', error);
  } finally {
    isLoggingOut.value = false;
  }
}

let unsubscribeNotifications: (() => void) | null = null;
let unsubscribeAuth: (() => void) | null = null;

function stopNotificationListener(): void {
  if (unsubscribeNotifications) {
    unsubscribeNotifications();
    unsubscribeNotifications = null;
  }
}

onMounted(() => {
  unsubscribeAuth = onAuthStateChanged(auth, (user) => {
    stopNotificationListener();
    unreadCount.value = 0;

    if (!user) return;

    try {
      unsubscribeNotifications = subscribeToUnreadCount(
        (count) => { unreadCount.value = count; },
        (error) => { console.error('Erreur de chargement du compteur de notifications :', error); }
      );
    } catch (error) {
      console.error('Impossible de suivre les notifications non lues :', error);
    }
  });
});

onUnmounted(() => {
  stopNotificationListener();
  if (unsubscribeAuth) {
    unsubscribeAuth();
    unsubscribeAuth = null;
  }
});
</script>

<style scoped>
.bottom-navigation {
  position: fixed;
  z-index: 1000;
  right: 50%;
  bottom: max(14px, env(safe-area-inset-bottom));
  display: flex;
  width: min(520px, calc(100% - 28px));
  height: var(--bottom-nav-height);
  align-items: center;
  justify-content: space-around;
  padding: 7px 10px;
  transform: translateX(50%);
  border: 1px solid rgba(244, 241, 237, 0.1);
  border-radius: 23px;
  background: rgba(29, 29, 35, 0.97);
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.38);
  backdrop-filter: blur(20px);
}

.nav-item {
  position: relative;
  display: flex;
  min-width: 0;
  height: 50px;
  flex: 1 1 0;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  border: 0;
  border-radius: 14px;
  background: transparent;
  color: var(--color-text-muted);
  text-decoration: none;
  -webkit-tap-highlight-color: transparent;
}

.nav-icon { font-size: 21px; line-height: 1; }
.nav-label { font-size: 9px; line-height: 1.2; }
.nav-item.is-active { color: var(--color-text); }
.nav-item.is-active::after { position: absolute; bottom: 1px; width: 4px; height: 4px; border-radius: 50%; background: var(--color-primary); content: ''; }

.publish-item { overflow: visible; }
.notification-nav-item { min-width: 48px; }
.publish-button {
  display: grid;
  width: 39px;
  height: 39px;
  place-items: center;
  border: 1px solid rgba(244, 241, 237, 0.2);
  border-radius: 14px;
  background: var(--color-primary);
  color: #ffffff;
  font-size: 28px;
  line-height: 1;
  box-shadow: 0 6px 18px rgba(196, 61, 79, 0.3);
}

.publish-item .nav-label { margin-top: 1px; }
.notification-icon-wrapper { position: relative; display: flex; }
.notification-badge { position: absolute; top: -6px; right: -9px; display: grid; min-width: 16px; height: 16px; place-items: center; padding: 0 4px; border: 2px solid var(--color-surface); border-radius: 20px; background: var(--color-primary); color: #ffffff; font-size: 9px; font-weight: 700; }
.nav-logout-button { font-family: inherit; }

@media (min-width: 760px) {
  .bottom-navigation { right: 28px; bottom: 24px; width: auto; min-width: 390px; transform: none; }
  .nav-item { min-width: 52px; }
}
</style>
