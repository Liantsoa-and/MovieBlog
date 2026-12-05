<template>
  <div class="movie-poster" :class="`movie-poster--${size}`">
    <img
      v-if="src && !imageFailed"
      :src="src"
      :alt="`Affiche de ${title}`"
      :loading="loading"
      @error="imageFailed = true"
    />

    <span v-else aria-hidden="true">🎬</span>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';

const props = withDefaults(
  defineProps<{
    src?: string | null;
    title: string;
    size: 'feed' | 'profile' | 'search' | 'selected';
    loading?: 'eager' | 'lazy';
  }>(),
  {
    src: null,
    loading: 'lazy',
  }
);

const imageFailed = ref(false);

watch(
  () => props.src,
  () => {
    imageFailed.value = false;
  }
);
</script>

<style scoped>
.movie-poster {
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  overflow: hidden;
  border: 1px solid rgba(244, 241, 237, 0.14);
  border-radius: 6px;
  background: #29292f;
  color: var(--color-text-secondary);
  box-shadow: 0 8px 17px rgba(0, 0, 0, 0.2);
}

.movie-poster img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.movie-poster span {
  font-size: 28px;
}

.movie-poster--feed {
  width: 88px;
  height: 126px;
  border-radius: 6px;
}

.movie-poster--profile {
  width: 80px;
  height: 118px;
}

.movie-poster--search {
  width: 54px;
  height: 78px;
  flex-basis: 54px;
  border-radius: var(--radius-sm);
}

.movie-poster--search span {
  font-size: 25px;
}

.movie-poster--selected {
  width: 96px;
  height: 140px;
  border-radius: 6px;
}
</style>
