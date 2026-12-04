
<template>
  <nav class="bottom-navigation">
    <a href="/home" class="nav-item">
      <span class="nav-icon">⌂</span>
      <span class="nav-label">Accueil</span>
    </a>

    <a href="/search" class="nav-item">
      <span class="nav-icon">⌕</span>
      <span class="nav-label">Recherche</span>
    </a>

    <a href="/publish" class="nav-item publish-item">
      <span class="publish-button">+</span>
      <span class="nav-label">Publier</span>
    </a>

    <RouterLink
      to="/notifications"
      class="nav-item notification-nav-item"
    >
      <span class="notification-icon-wrapper">
        <span class="nav-icon">♧</span>

        <span
          v-if="unreadCount > 0"
          class="notification-badge"
        >
          {{ unreadCount > 99 ? '99+' : unreadCount }}
        </span>
      </span>

      <span class="nav-label">Notifications</span>
    </RouterLink>

    <RouterLink to="/profile" class="nav-item">
      <span class="nav-icon">♙</span>
      <span class="nav-label">Profil</span>
    </RouterLink>

    <button
      type="button"
      class="nav-item nav-logout-button"
      :disabled="isLoggingOut"
      @click="handleLogout"
    >
      <span class="nav-icon">⎋</span>
      <span class="nav-label">{{ isLoggingOut ? '...' : 'Quitter' }}</span>
    </button>
  </nav>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { onAuthStateChanged } from 'firebase/auth';

import { useAuth } from '@/composables/useAuth';
import { auth } from '@/services/firebase';
import { subscribeToUnreadCount } from '@/services/notificationService';

const router = useRouter();
const { logout } = useAuth();

const unreadCount = ref(0);
const isLoggingOut = ref(false);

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
        (count) => {
          unreadCount.value = count;
        },
        (error) => {
          console.error(
            'Erreur de chargement du compteur de notifications :',
            error
          );
        }
      );
    } catch (error) {
      console.error(
        'Impossible de suivre les notifications non lues :',
        error
      );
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
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);

  width: 100%;
  max-width: 420px;
  height: 54px;

  display: flex;
  align-items: center;
  justify-content: space-around;

  padding: 0 8px;

  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 0;

  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.4);

  overflow: visible;
  z-index: 1000;
}

.nav-item {
  position: relative;
  flex: 1;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text-secondary);
  text-decoration: none;
}

.nav-icon {
  font-size: 22px;
  line-height: 1;
}

.notification-icon-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.notification-badge {
  position: absolute;
  top: -9px;
  right: -12px;

  min-width: 17px;
  height: 17px;
  padding: 0 4px;

  display: flex;
  align-items: center;
  justify-content: center;

  border: 2px solid var(--color-surface);
  border-radius: 20px;

  background: var(--color-primary);
  color: white;

  font-size: 10px;
  font-weight: 800;
  line-height: 1;
}

.publish-button {
  position: relative;
  top: -13px;

  width: 48px;
  height: 48px;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: var(--color-primary);
  color: white;

  font-size: 30px;
  border-radius: var(--radius-full);

  box-shadow: 0 4px 15px rgba(229, 9, 20, 0.4);
}

.nav-logout-button {
  background: none;
  border: none;
  padding: 0;
  font: inherit;
  cursor: pointer;
}

.nav-label {
  display: none;
}
</style>
