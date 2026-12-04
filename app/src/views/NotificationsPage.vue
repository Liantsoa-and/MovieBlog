
<template>
  <ion-page>
    <ion-content :fullscreen="true" class="notifications-content">
      <main class="notifications-container">
        <header class="notifications-header">
          <h1>Notifications</h1>
          <p>Retrouve les dernières activités de ta communauté.</p>

          <button
            v-if="notifications.some((item) => !item.isRead)"
            type="button"
            class="mark-all-button"
            :disabled="isMarkingAll"
            @click="markAllAsRead"
          >
            {{ isMarkingAll ? 'Chargement...' : 'Tout marquer comme lu' }}
          </button>
        </header>

        <div v-if="isLoading" class="notification-state">
          Chargement des notifications...
        </div>

        <div v-else-if="errorMessage" class="notification-state error-message">
          <p>{{ errorMessage }}</p>
          <button type="button" @click="startListening">
            Réessayer
          </button>
        </div>

        <div v-else-if="notifications.length === 0" class="notification-state">
          <div class="empty-icon">♧</div>
          <h2>Aucune notification</h2>
          <p>
            Tu seras informé ici lorsqu'une personne commencera à te suivre
            ou lorsqu'un utilisateur que tu suis publiera une expérience.
          </p>
        </div>

        <section v-else class="notification-list">
          <button
            v-for="notification in notifications"
            :key="notification.id"
            type="button"
            class="notification-item"
            :class="{ unread: !notification.isRead }"
            @click="openNotification(notification)"
          >
            <div class="notification-avatar">
              <img
                v-if="notification.sender?.avatarUrl"
                :src="notification.sender.avatarUrl"
                :alt="`Avatar de ${notification.sender.displayName}`"
              />
              <span v-else>
                {{
                  notification.sender?.displayName
                    ?.charAt(0)
                    .toUpperCase() || '?'
                }}
              </span>
            </div>

            <div class="notification-info">
              <p>
                <strong>
                  {{ notification.sender?.displayName || 'Utilisateur MovieBlog' }}
                </strong>

                <template v-if="notification.type === 'new_follower'">
                  a commencé à te suivre.
                </template>

                <template v-else>
                  a publié une nouvelle expérience :
                  <strong>{{ notification.experienceTitle }}</strong>
                </template>
              </p>

              <span class="notification-date">
                {{ formatDate(notification.createdAt) }}
              </span>
            </div>

            <span
              v-if="!notification.isRead"
              class="unread-indicator"
            ></span>
          </button>
        </section>
      </main>
    </ion-content>

    <BottomNavigation />
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { IonPage, IonContent } from '@ionic/vue';

import BottomNavigation from '@/components/layout/BottomNavigation.vue';

import {
  subscribeToNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from '@/services/notificationService';

import { getUserProfileByUid } from '@/services/userService';

import type { AppNotification } from '@/types/notification';
import type { UserSearchResult } from '@/types/user';

interface DisplayNotification extends AppNotification {
  sender: UserSearchResult | null;
}

const router = useRouter();

const notifications = ref<DisplayNotification[]>([]);
const isLoading = ref(true);
const isMarkingAll = ref(false);
const errorMessage = ref('');

let unsubscribe: (() => void) | null = null;
let requestId = 0;

function formatDate(timestamp: AppNotification['createdAt']): string {
  if (!timestamp || typeof timestamp.toDate !== 'function') {
    return 'Récemment';
  }

  const date = timestamp.toDate();
  const now = new Date();
  const difference = Math.max(0, now.getTime() - date.getTime());

  const minutes = Math.floor(difference / 60000);
  const hours = Math.floor(difference / 3600000);
  const days = Math.floor(difference / 86400000);

  if (minutes < 1) return "À l'instant";
  if (minutes < 60) return `Il y a ${minutes} min`;
  if (hours < 24) return `Il y a ${hours} h`;
  if (days === 1) return 'Hier';
  if (days < 7) return `Il y a ${days} jours`;

  return date.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

async function mapNotifications(
  items: AppNotification[]
): Promise<DisplayNotification[]> {
  const currentRequest = ++requestId;

  const senderUids = [...new Set(items.map((item) => item.senderUid))];

  const profiles = await Promise.all(
    senderUids.map((uid) => getUserProfileByUid(uid))
  );

  if (currentRequest !== requestId) {
    return notifications.value;
  }

  const profileMap = new Map<string, UserSearchResult>();

  profiles.forEach((profile) => {
    if (profile) {
      profileMap.set(profile.uid, profile);
    }
  });

  return items.map((item) => ({
    ...item,
    sender: profileMap.get(item.senderUid) ?? null,
  }));
}

function startListening(): void {
  if (unsubscribe) {
    unsubscribe();
    unsubscribe = null;
  }

  isLoading.value = true;
  errorMessage.value = '';

  try {
    unsubscribe = subscribeToNotifications(
      async (items) => {
        try {
          notifications.value = await mapNotifications(items);
          isLoading.value = false;
        } catch (error) {
          console.error('Erreur de chargement des profils :', error);
          errorMessage.value = 'Impossible de charger les auteurs des notifications.';
          isLoading.value = false;
        }
      },
      (error) => {
        console.error('Erreur des notifications :', error);
        errorMessage.value = 'Impossible de charger les notifications.';
        isLoading.value = false;
      }
    );
  } catch (error) {
    console.error('Erreur d abonnement aux notifications :', error);
    errorMessage.value = 'Impossible de se connecter aux notifications.';
    isLoading.value = false;
  }
}

async function openNotification(
  notification: DisplayNotification
): Promise<void> {
  try {
    if (!notification.isRead) {
      await markNotificationAsRead(notification.id);
    }

    const username = notification.sender?.username;

    if (username) {
      await router.push({
        name: 'Profile',
        params: { username },
      });
    }
  } catch (error) {
    console.error('Erreur lors de l ouverture de la notification :', error);
  }
}

async function markAllAsRead(): Promise<void> {
  if (isMarkingAll.value) return;

  isMarkingAll.value = true;

  try {
    await markAllNotificationsAsRead();
  } catch (error) {
    console.error('Erreur lors du marquage des notifications :', error);
    errorMessage.value = 'Impossible de marquer les notifications comme lues.';
  } finally {
    isMarkingAll.value = false;
  }
}

onMounted(() => {
  startListening();
});

onUnmounted(() => {
  requestId++;

  if (unsubscribe) {
    unsubscribe();
    unsubscribe = null;
  }
});
</script>

<style scoped>
.notifications-content {
  --background: var(--color-background);
}

.notifications-container {
  max-width: 650px;
  min-height: 100%;
  margin: 0 auto;
  padding: 24px 15px 110px;
  color: var(--color-text);
}

.notifications-header {
  margin-bottom: 25px;
}

.notifications-header h1 {
  font-size: 25px;
  font-weight: 800;
}

.notifications-header p {
  margin-top: 7px;
  color: var(--color-text-secondary);
  font-size: 14px;
}

.mark-all-button {
  margin-top: 15px;
  padding: 9px 14px;
  border: 1px solid var(--color-border);
  border-radius: 9px;
  background: var(--color-surface);
  color: var(--color-primary);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.mark-all-button:disabled {
  opacity: 0.6;
}

.notification-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.notification-item {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 12px;
  padding: 13px;
  border: 1px solid var(--color-border);
  border-radius: 12px;
  background: var(--color-surface);
  text-align: left;
  cursor: pointer;
}

.notification-item.unread {
  background: var(--color-surface-hover);
  border-color: var(--color-primary);
}

.notification-avatar {
  display: grid;
  width: 46px;
  height: 46px;
  flex: 0 0 46px;
  place-items: center;
  overflow: hidden;
  border-radius: 50%;
  background: var(--color-background);
  color: var(--color-text);
  font-size: 19px;
  font-weight: 700;
}

.notification-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.notification-info {
  min-width: 0;
  flex: 1;
}

.notification-info p {
  color: var(--color-text);
  font-size: 13px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.notification-info p strong {
  font-weight: 700;
}

.notification-date {
  display: block;
  margin-top: 6px;
  color: var(--color-text-secondary);
  font-size: 12px;
}

.unread-indicator {
  width: 9px;
  height: 9px;
  flex: 0 0 9px;
  border-radius: 50%;
  background: var(--color-primary);
}

.notification-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 45px 15px;
  color: var(--color-text-secondary);
  font-size: 14px;
  text-align: center;
}

.notification-state h2 {
  color: var(--color-text);
  font-size: 17px;
}

.notification-state button {
  padding: 10px 18px;
  border: 0;
  border-radius: 9px;
  background: var(--color-primary);
  color: white;
  font-weight: 600;
}

.empty-icon {
  font-size: 40px;
}

.error-message {
  color: #ff8b8b;
}
</style>
