
<template>
  <article class="experience-card">

    <div class="experience-header">
      <div class="author-info">
        <img
          :src="avatar"
          alt="Photo de profil"
          class="author-avatar"
        />

        <div class="author-details">
          <h3>{{ author }}</h3>
          <span>{{ date }}</span>
        </div>
      </div>

      <button class="more-button">⋮</button>
    </div>

    <div class="movie-info">
      <img
        :src="poster"
        :alt="'Affiche du film ' + movie"
        class="movie-poster"
      />

      <div class="movie-details">
        <h2>{{ movie }}</h2>
        <span class="movie-year">{{ year }}</span>

        <div class="movie-rating">
          <span>★</span>
          <strong>{{ rating }}/5</strong>
        </div>
      </div>
    </div>

    <div class="experience-content">
      <p>{{ description }}</p>
    </div>

  </article>
</template>

<script setup lang="ts">
defineProps<{
  author: string;
  avatar: string;
  date: string;
  movie: string;
  poster: string;
  year: number;
  rating: number;
  description: string;
}>();
</script>



<style scoped>

.experience-card {
  background: linear-gradient(145deg, #202020, #171717);
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 0px;
  padding: 16px;
  margin-bottom: 5px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
}

/* En-tête */
.experience-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}

.author-info {
  display: flex;
  align-items: center;
  gap: 11px;
}

.author-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(229, 9, 20, 0.65);
}

.author-details h3 {
  font-size: 14px;
  font-weight: 700;
  color: #ffffff;
}

.author-details span {
  font-size: 12px;
  color: #888888;
}

.more-button {
  background: transparent;
  border: none;
  color: #999999;
  font-size: 23px;
}

/* Film */
.movie-info {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 18px;
}

.movie-poster {
  width: 100px;
  height: 145px;
  object-fit: cover;
  border-radius: 12px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.4);
}

.movie-details {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
}

.movie-details h2 {
  font-size: 19px;
  font-weight: 700;
  color: #ffffff;
}

.movie-year {
  font-size: 13px;
  color: #888888;
}

.movie-rating {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
}

.movie-rating span {
  color: #f5bd45;
  font-size: 18px;
}

.movie-rating strong {
  color: #f5bd45;
  font-size: 14px;
  font-weight: 700;
}

/* Avis */
.experience-content {
  padding-top: 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.experience-content p {
  font-size: 14px;
  line-height: 1.7;
  color: #c4c4c4;
}

</style>
