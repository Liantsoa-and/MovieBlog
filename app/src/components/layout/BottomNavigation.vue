
<template>
  <nav class="bottom-navigation">

    <a href="/home" class="nav-item active">
      <span class="nav-icon">⌂</span>
      <span class="nav-label">Accueil</span>
    </a>

    <a href="/search" class="nav-item">
      <span class="nav-icon">⌕</span>
      <span class="nav-label">Recherche</span>
    </a>

    <a href="/publish" class="nav-item publish-item">
      <span class="publish-button">+</span>
      <span class="nav-label">Publier</span>
    </a>

    <a href="/notifications" class="nav-item">
      <span class="nav-icon">♧</span>
      <span class="nav-label">Notifications</span>
    </a>

    <RouterLink to="/profile" class="nav-item">
      <span class="nav-icon">♙</span>
      <span class="nav-label">Profil</span>
    </RouterLink>

  </nav>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';
</script>

<style scoped>


.bottom-navigation {
  position: fixed;
  bottom: 0px;
  left: 50%;
  transform: translateX(-50%);

  width: 100%;
  max-width: 420px;
  height: 54px;

  display: flex;
  align-items: center;
  justify-content: space-around;

  padding: 0 8px;

  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 0px;

  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.4);

  overflow: visible;
  z-index: 1000;
}

.nav-item {
  flex: 1;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text-secondary);
}

.nav-icon {
  font-size: 22px;
  line-height: 1;
}

.publish-button {
  position: relative;
  top: -13px;

  width: 48px;
  height: 48px;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: var(--color-primary);
  color: white;

  font-size: 30px;
  border-radius: var(--radius-full);

  box-shadow: 0 4px 15px rgba(229, 9, 20, 0.4);
}
.nav-label {
  display: none;
}

</style>
