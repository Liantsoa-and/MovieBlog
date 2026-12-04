
<template>
  <ion-page>
    <ion-content :fullscreen="true" class="home-content">
      <main class="home-container">
        <header class="home-header">
          <h1>MovieBlog</h1>
          <p>Bienvenue dans votre univers cinéma.</p>
        </header>

        <div v-if="isLoading" class="feed-state" role="status" aria-live="polite">
          Chargement des expériences...
        </div>

        <div
          v-else-if="errorMessage"
          class="feed-state error-message"
          role="alert"
        >
          <p>{{ errorMessage }}</p>
          <button type="button" @click="loadFeed">
            Réessayer
          </button>
        </div>

        <div v-else-if="experiences.length === 0" class="feed-state" role="status">
          <h2>Aucune expérience pour le moment</h2>
          <p>Sois le premier à partager ton avis sur un film !</p>
        </div>

        <section
          v-else
          class="experience-list"
          aria-label="Fil des expériences"
        >
          <ExperienceCard
            v-for="experience in experiences"
            :key="experience.id"
            :author="experience.author"
            :username="experience.username"
            :avatar="experience.avatar"
            :date="experience.date"
            :movie="experience.movie"
            :poster-url="experience.posterUrl"
            :rating="experience.rating"
            :description="experience.description"
            @open-profile="openProfile(experience.username)"
          />

          <div v-if="isLoadingMore" class="feed-state" role="status">
            Chargement...
          </div>

          <button
            v-if="hasMore && !isLoadingMore"
            class="load-more-button"
            type="button"
            @click="loadMore"
          >
            Voir plus
          </button>
        </section>
      </main>
    </ion-content>

    <BottomNavigation />
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { IonPage, IonContent } from '@ionic/vue';

import BottomNavigation from '@/components/layout/BottomNavigation.vue';
import ExperienceCard from '@/components/ExperienceCard.vue';

import {
  getRecentExperiences,
  type ExperiencePage,
} from '@/services/experienceService';

import { getUserProfilesByUids } from '@/services/userService';

import type { Experience } from '@/types/experience';
import type { UserSearchResult } from '@/types/user';
import type {
  QueryDocumentSnapshot,
  DocumentData,
} from 'firebase/firestore';

interface FeedExperience {
  id: string;
  author: string;
  username: string;
  avatar: string | null;
  date: string;
  movie: string;
  posterUrl: string | null;
  rating: number;
  description: string;
}

const router = useRouter();

const experiences = ref<FeedExperience[]>([]);
const isLoading = ref(true);
const isLoadingMore = ref(false);
const errorMessage = ref('');
const hasMore = ref(false);

const profiles = new Map<string, UserSearchResult>();

let cursor: QueryDocumentSnapshot<DocumentData> | null = null;

function formatDate(timestamp: Experience['createdAt']): string {
  if (!timestamp || typeof timestamp.toDate !== 'function') {
    return 'Publication récente';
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

function mapExperience(
  experience: Experience,
  profile: UserSearchResult | undefined
): FeedExperience {
  return {
    id: experience.id,
    author: profile?.displayName ?? 'Utilisateur MovieBlog',
    username: profile?.username ?? '',
    avatar: profile?.avatarUrl ?? null,
    date: formatDate(experience.createdAt),
    movie: experience.title,
    posterUrl: experience.posterUrl ?? null,
    rating: experience.rating,
    description: experience.content,
  };
}

async function loadPage(append = false): Promise<void> {
  if (append) {
    isLoadingMore.value = true;
  } else {
    isLoading.value = true;
    errorMessage.value = '';
  }

  try {
    const page: ExperiencePage = await getRecentExperiences(
      append ? cursor : null
    );

    const uids = [
      ...new Set(page.items.map((experience) => experience.authorUid)),
    ].filter((uid) => !profiles.has(uid));

    if (uids.length) {
      const loadedProfiles = await getUserProfilesByUids(uids);

      for (const profile of loadedProfiles) {
        profiles.set(profile.uid, profile);
      }
    }

    const mapped = page.items.map((experience) =>
      mapExperience(experience, profiles.get(experience.authorUid))
    );

    experiences.value = append
      ? [...experiences.value, ...mapped]
      : mapped;

    cursor = page.cursor;
    hasMore.value = page.hasMore;
  } catch (error) {
    console.error('Erreur de chargement du fil :', error);

    errorMessage.value =
      error instanceof Error
        ? error.message
        : 'Impossible de charger les publications.';
  } finally {
    isLoading.value = false;
    isLoadingMore.value = false;
  }
}

async function loadFeed(): Promise<void> {
  cursor = null;
  profiles.clear();
  experiences.value = [];
  hasMore.value = false;

  await loadPage(false);
}

async function loadMore(): Promise<void> {
  if (isLoadingMore.value || !hasMore.value) return;

  await loadPage(true);
}

function openProfile(username: string): void {
  if (!username) return;

  router.push({
    name: 'PublicProfile',
    params: { username },
  });
}

onMounted(() => {
  void loadFeed();
});
</script>

<style scoped>
.home-content {
  --background: var(--color-background);
}

.home-container {
  max-width: 650px;
  min-height: 100%;
  margin: 0 auto;
  padding: 20px 15px 110px;
  color: var(--color-text);
}

.home-header {
  margin-bottom: 24px;
}

.home-header h1 {
  font-size: 27px;
  font-weight: 800;
  color: var(--color-text);
}

.home-header p {
  margin-top: 6px;
  font-size: 14px;
  color: var(--color-text-secondary);
}

.experience-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.feed-state {
  padding: 35px 15px;
  text-align: center;
  color: var(--color-text-secondary);
  font-size: 14px;
}

.feed-state h2 {
  margin-bottom: 8px;
  color: var(--color-text);
  font-size: 17px;
}

.feed-state button,
.load-more-button {
  margin-top: 15px;
  padding: 11px 20px;
  border: 0;
  border-radius: 9px;
  background: var(--color-primary);
  color: white;
  font-weight: 600;
}

.load-more-button {
  width: 100%;
  cursor: pointer;
}

.error-message {
  color: #ff8b8b;
}
</style>
