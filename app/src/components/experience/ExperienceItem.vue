<template>
  <article class="experience-item">
    <div class="experience-movie">
      <MoviePoster
        :src="experience.posterUrl"
        :title="experience.title"
        size="profile"
      />

      <div class="experience-movie-details">
        <h3>{{ experience.title }}</h3>
        <span class="experience-rating">{{ experience.rating }}/5 ★</span>
      </div>
    </div>

    <p>{{ experience.content }}</p>

    <div v-if="isOwner" class="experience-actions">
      <button
        type="button"
        :disabled="isBusy"
        @click="$emit('edit', experience)"
      >
        Modifier
      </button>
      <button
        type="button"
        :disabled="isBusy"
        @click="$emit('remove', experience.id)"
      >
        Supprimer
      </button>
    </div>
  </article>
</template>

<script setup lang="ts">
import MoviePoster from '@/components/common/MoviePoster.vue';
import type { Experience } from '@/types/experience';

defineProps<{
  experience: Experience;
  isOwner: boolean;
  isBusy: boolean;
}>();

defineEmits<{
  edit: [experience: Experience];
  remove: [id: string];
}>();
</script>

<style scoped>
.experience-item {
  margin-top: 16px;
  padding: 20px;
  border: 1px solid rgba(244, 241, 237, 0.08);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.experience-movie {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 14px;
}

.experience-movie-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.experience-movie-details h3 {
  color: var(--color-text);
  font-size: 16px;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.experience-rating {
  color: var(--color-gold);
  font-size: 14px;
  font-weight: 700;
}

.experience-actions { display: flex; gap: 10px; margin-top: 14px; }
.experience-actions button { padding: 8px 12px; border: 1px solid var(--color-border); border-radius: var(--radius-full); background: transparent; color: var(--color-text-secondary); font-size: 12px; }
.experience-actions button:hover:not(:disabled) { border-color: var(--color-primary); color: var(--color-text); }

.experience-item > p {
  color: var(--color-text-secondary);
  font-size: 14px;
  line-height: 1.5;
  white-space: pre-wrap;
}
</style>
