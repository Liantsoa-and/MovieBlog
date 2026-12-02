
<template>
  <ion-page>
    <ion-content :fullscreen="true" class="profile-content">
      <div class="profile-container">

        <!-- En-tête du profil -->
        <header class="profile-header">
          <img
            src="https://i.pravatar.cc/150?img=12"
            alt="Photo de profil"
            class="profile-avatar"
          />

          <h1>Alex Martin</h1>
          <span class="profile-username">@alexmartin</span>

          <p class="profile-bio">
            Passionné de cinéma 🎬
            Toujours à la recherche du prochain chef-d'œuvre.
          </p>

          <!-- Statistiques -->
          <div class="profile-stats">
            <div class="stat-item">
              <strong>24</strong>
              <span>Expériences</span>
            </div>

            <div class="stat-item">
              <strong>1.2k</strong>
              <span>Abonnés</span>
            </div>

            <div class="stat-item">
              <strong>180</strong>
              <span>Abonnements</span>
            </div>
          </div>

          <button class="follow-button">
            Suivre
          </button>
        </header>

        <!-- Liste des expériences -->
        <section class="profile-experiences">
          <h2>Ses expériences</h2>

          <ExperienceCard
            v-for="experience in experiences"
            :key="experience.id"
            :author="experience.author"
            :avatar="experience.avatar"
            :date="experience.date"
            :movie="experience.movie"
            :poster="experience.poster"
            :year="experience.year"
            :rating="experience.rating"
            :description="experience.description"
          />
        </section>

      </div>
    </ion-content>

    <BottomNavigation />
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import BottomNavigation from '@/components/layout/BottomNavigation.vue';
import ExperienceCard from '@/components/ExperienceCard.vue';

const experiences = [
  {
    id: 1,
    author: 'Alex Martin',
    avatar: 'https://i.pravatar.cc/100?img=12',
    date: 'Il y a 2 jours',
    movie: 'Oppenheimer',
    poster: 'https://image.tmdb.org/t/p/w500/ptpr0kGAckfQkJeJIt8st5dglvd.jpg',
    year: 2023,
    rating: 4.5,
    description: 'Un film impressionnant. La réalisation et la musique créent une expérience intense du début à la fin.'
  },
  {
    id: 2,
    author: 'Alex Martin',
    avatar: 'https://i.pravatar.cc/100?img=12',
    date: 'Il y a 5 jours',
    movie: 'Interstellar',
    poster: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
    year: 2014,
    rating: 5,
    description: 'Une œuvre magnifique qui mélange science-fiction, émotions et réflexion sur le temps.'
  },
  {
    id: 3,
    author: 'Alex Martin',
    avatar: 'https://i.pravatar.cc/100?img=12',
    date: 'Il y a une semaine',
    movie: 'Inception',
    poster: 'https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg',
    year: 2010,
    rating: 4.8,
    description: 'Un scénario intelligent et une mise en scène exceptionnelle. Un film qui mérite plusieurs visionnages.'
  }
];
</script>

<style scoped>
.profile-content {
  --background: var(--color-background);
}

.profile-container {
  padding: 30px 18px 110px;
}

/* En-tête du profil */
.profile-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding-bottom: 30px;
  border-bottom: 1px solid var(--color-border);
}

.profile-avatar {
  width: 105px;
  height: 105px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid var(--color-primary);
  padding: 3px;
}

.profile-header h1 {
  margin-top: 16px;
  font-size: 23px;
  font-weight: 700;
  color: var(--color-text);
}

.profile-username {
  margin-top: 4px;
  font-size: 13px;
  color: var(--color-text-secondary);
}

.profile-bio {
  max-width: 280px;
  margin-top: 16px;
  font-size: 14px;
  line-height: 1.6;
  color: var(--color-text-secondary);
}

/* Statistiques */
.profile-stats {
  display: flex;
  justify-content: space-around;
  width: 100%;
  margin-top: 25px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-item strong {
  font-size: 19px;
  color: var(--color-text);
}

.stat-item span {
  font-size: 12px;
  color: var(--color-text-secondary);
}

/* Bouton suivre */
.follow-button {
  width: 100%;
  max-width: 250px;
  margin-top: 25px;
  padding: 13px;
  background: var(--color-primary);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  transition: background 0.2s ease;
}

.follow-button:hover {
  background: var(--color-primary-hover);
}

/* Expériences */
.profile-experiences {
  margin-top: 28px;
}

.profile-experiences h2 {
  margin-bottom: 18px;
  font-size: 18px;
  font-weight: 700;
  color: var(--color-text);
}
</style>
