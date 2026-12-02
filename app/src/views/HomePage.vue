
<template>
  <ion-page>
    <ion-content :fullscreen="true" class="home-content">

      <div class="home-container">
  <h1>MovieBlog</h1>
  <p>Bienvenue dans votre univers cinéma.</p>


<div class="experience-list">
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
</div>


</div>

    </ion-content>

    <BottomNavigation />
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import BottomNavigation from '@/components/layout/BottomNavigation.vue';
import ExperienceCard from '@/components/ExperienceCard.vue';

import { ref } from 'vue';

const experiences = ref([
  {
    id: 1,
    author: 'Alex Martin',
    avatar: 'https://i.pravatar.cc/100?img=12',
    date: 'Il y a 2 heures',
    movie: 'Oppenheimer',
    poster: 'https://image.tmdb.org/t/p/w500/ptpr0kGAckfQkJeJIt8st5dglvd.jpg',
    year: 2023,
    rating: 4.5,
    description: 'Un film absolument incroyable ! La réalisation de Christopher Nolan et la performance des acteurs sont exceptionnelles.'
  },
  {
    id: 2,
    author: 'Sarah Johnson',
    avatar: 'https://i.pravatar.cc/100?img=47',
    date: 'Il y a 5 heures',
    movie: 'Interstellar',
    poster: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
    year: 2014,
    rating: 5,
    description: 'Une expérience émotionnelle incroyable. La musique, les effets visuels et l’histoire m’ont complètement transportée.'
  },
  {
    id: 3,
    author: 'Lucas Bernard',
    avatar: 'https://i.pravatar.cc/100?img=11',
    date: 'Hier',
    movie: 'Inception',
    poster: 'https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg',
    year: 2010,
    rating: 4.8,
    description: 'Un scénario intelligent qui pousse à réfléchir. Chaque visionnage révèle de nouveaux détails.'
  },
  {
    id: 4,
    author: 'Emma Wilson',
    avatar: 'https://i.pravatar.cc/100?img=44',
    date: 'Hier',
    movie: 'Dune: Part Two',
    poster: 'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
    year: 2024,
    rating: 4.7,
    description: 'Visuellement spectaculaire ! Les paysages, les combats et l’ambiance sonore donnent une véritable impression de grandeur.'
  },
  {
    id: 5,
    author: 'Michael Brown',
    avatar: 'https://i.pravatar.cc/100?img=13',
    date: 'Il y a 2 jours',
    movie: 'The Dark Knight',
    poster: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
    year: 2008,
    rating: 5,
    description: 'Le Joker est exceptionnel. Un film sombre, intense et parfaitement maîtrisé du début à la fin.'
  }
]);

</script>

<style scoped>
.home-content {
  --background: var(--color-background);
}

.home-container {
  padding: 15px;
  color: var(--color-text);
}
</style>
