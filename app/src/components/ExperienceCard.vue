
<template>
  <article class="experience-card">
    <div class="experience-header">
      <button
        class="author-info"
        type="button"
        @click="$emit('openProfile')"
      >
        <div class="author-avatar">
          <img
            v-if="avatar && !avatarFailed"
            :src="avatar"
            alt=""
            @error="avatarFailed = true"
          />
          <span v-else>{{ authorInitial }}</span>
        </div>

        <div class="author-details">
          <h3>{{ author }}</h3>
          <span v-if="username">@{{ username }}</span>
          <span>{{ date }}</span>
        </div>
      </button>
    </div>

    <div class="movie-info">
      <MoviePoster :src="posterUrl" :title="movie" size="feed" />

      <div class="movie-details">
        <h2>{{ movie }}</h2>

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
import { computed, ref, watch } from 'vue';
import MoviePoster from '@/components/common/MoviePoster.vue';

const props = defineProps<{
  author: string;
  username: string;
  avatar: string | null;
  date: string;
  movie: string;
  posterUrl?: string | null;
  rating: number;
  description: string;
}>();

defineEmits<{
  openProfile: [];
}>();

const avatarFailed = ref(false);

const authorInitial = computed(() =>
  props.author.trim().charAt(0).toLocaleUpperCase() || '?'
);

watch(
  () => props.avatar,
  () => {
    avatarFailed.value = false;
  }
);

</script>

<style scoped>
.experience-card {
  position: relative;
  padding: 20px 22px 22px;
  border: 1px solid rgba(244, 241, 237, 0.08);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.18);
}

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
  padding: 0;
  border: 0;
  background: transparent;
  text-align: left;
  cursor: pointer;
}

.author-avatar {
  display: grid;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  place-items: center;
  overflow: hidden;
  border-radius: 50%;
  border: 1px solid rgba(196, 61, 79, 0.5);
  background: var(--color-surface-hover);
  color: var(--color-text);
  font-size: 17px;
  font-weight: 700;
}

.author-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.author-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.author-details h3 {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text);
}

.author-details span {
  font-size: 12px;
  color: var(--color-text-secondary);
}

.movie-info {
  display: flex;
  align-items: center;
  gap: 19px;
  margin-bottom: 20px;
}

.movie-details {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
  min-width: 0;
}

.movie-details h2 {
  font-size: 24px;
  line-height: 1.15;
  color: var(--color-text);
  font-weight: 800;
}

.movie-rating {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
}

.movie-rating span {
  color: var(--color-gold);
  font-size: 18px;
}

.movie-rating strong {
  color: var(--color-gold);
  font-size: 14px;
  font-weight: 700;
}

.experience-content {
  padding: 2px 0 0 99px;
}

.experience-content p {
  margin: 0;
  color: #d5d2cf;
  font-size: 14px;
  line-height: 1.75;
  white-space: pre-wrap;
}

@media (max-width: 480px) {
  .experience-card { padding: 16px 15px 18px; }
  .experience-header { margin-bottom: 15px; }
  .movie-info { align-items: flex-start; gap: 14px; margin-bottom: 15px; }
  .movie-details { padding-top: 5px; }
  .experience-content { padding-left: 0; }
  .movie-details h2 { font-size: 21px; }
}
</style>
