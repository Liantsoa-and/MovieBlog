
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
      <div class="movie-poster">
        <img
          v-if="posterUrl && !posterFailed"
          :src="posterUrl"
          :alt="`Affiche de ${movie}`"
          loading="lazy"
          @error="posterFailed = true"
        />

        <div v-else class="movie-placeholder" aria-hidden="true">
          🎬
        </div>
      </div>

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
const posterFailed = ref(false);

const authorInitial = computed(() =>
  props.author.trim().charAt(0).toLocaleUpperCase() || '?'
);

watch(
  () => props.avatar,
  () => {
    avatarFailed.value = false;
  }
);

watch(
  () => props.posterUrl,
  () => {
    posterFailed.value = false;
  }
);
</script>

<style scoped>
.experience-card {
  background: linear-gradient(145deg, #202020, #171717);
  border: 1px solid rgba(255, 255, 255, 0.07);
  padding: 16px;
  margin-bottom: 5px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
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
  border: 2px solid rgba(229, 9, 20, 0.65);
  background: #303030;
  color: white;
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
  font-weight: 700;
  color: #ffffff;
}

.author-details span {
  font-size: 12px;
  color: #888888;
}

.movie-info {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 18px;
}

.movie-poster {
  width: 80px;
  height: 110px;
  flex-shrink: 0;
  overflow: hidden;
  border-radius: 10px;
  background: #292929;
}

.movie-poster img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.movie-placeholder {
  display: grid;
  width: 100%;
  height: 100%;
  place-items: center;
  font-size: 32px;
}

.movie-details {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
  min-width: 0;
}

.movie-details h2 {
  font-size: 19px;
  font-weight: 700;
  color: #ffffff;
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

.experience-content {
  padding-top: 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.experience-content p {
  font-size: 14px;
  line-height: 1.7;
  color: #c4c4c4;
  white-space: pre-wrap;
}
</style>
