
<template>
  <RouterLink
    :to="{ name: 'Profile', params: { username } }"
    class="user-result-card"
  >

    <div class="user-info">

      <img
        v-if="avatar"
        :src="avatar"
        :alt="'Photo de profil de ' + name"
        class="user-avatar"
      />

      <div v-else class="user-avatar avatar-placeholder">
        {{ name.charAt(0).toUpperCase() }}
      </div>

      <div class="user-details">
        <h3>{{ name }}</h3>
        <span>@{{ username }}</span>
      </div>

    </div>

    <span class="user-arrow">›</span>

  </RouterLink>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';

defineProps<{
  name: string;
  username: string;
  avatar: string | null;
}>();
</script>

<style scoped>
.user-result-card {
  display: flex;
  align-items: center;
  justify-content: space-between;

  padding: 14px;
  margin-bottom: 10px;

  background: var(--color-surface);
  border: 1px solid rgba(244, 241, 237, 0.09);
  border-radius: var(--radius-md);
  transition: border-color 0.18s ease, background 0.18s ease;
}

.user-result-card:hover {
  background: var(--color-surface-hover);
  border-color: rgba(196, 61, 79, 0.4);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 13px;
}

.user-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid rgba(196, 61, 79, 0.4);
}

.avatar-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-surface-hover);
  color: var(--color-text);
  font-size: 18px;
  font-weight: 600;
}

.user-details h3 {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text);
}

.user-details span {
  display: block;
  margin-top: 3px;
  font-size: 12px;
  color: var(--color-text-secondary);
}

.user-arrow {
  font-size: 27px;
  color: var(--color-text-muted);
}
</style>
