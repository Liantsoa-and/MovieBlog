
<template>
  <ion-page>
    <ion-content :fullscreen="true" class="publish-content">
      <div class="publish-container">

        <header class="publish-header">
          <h1>Nouvelle expérience</h1>
          <p>Partage ton ressenti après avoir regardé un film.</p>
        </header>

        <form class="publish-form">

          <!-- Sélection du film -->
          <div class="form-group">
            <label for="movie">Film</label>
            <input
              id="movie"
              type="text"
              placeholder="Ex : Interstellar"
            />
          </div>

          <!-- Note -->
          <div class="form-group">
            <label>Ta note</label>

            <div class="rating-container">
              <span
                v-for="star in 5"
                :key="star"
                class="rating-star"
                :class="{ selected: star <= rating }"
                @click="rating = star"
              >
                ★
              </span>

              <span class="rating-value">
                {{ rating }}/5
              </span>
            </div>
          </div>

          <!-- Description -->
          <div class="form-group">
            <label for="description">Ton expérience</label>
            <textarea
              id="description"
              rows="6"
              placeholder="Qu'as-tu pensé de ce film ? Raconte ton expérience..."
            ></textarea>
          </div>

          <!-- Image -->
          <div class="form-group">
            <label>Ajouter une photo (facultatif)</label>

            <label for="experience-image" class="image-upload">
              <span class="upload-icon">＋</span>
              <strong>Ajouter une image</strong>
              <span>Choisis une photo depuis ton téléphone</span>
            </label>

            <input
              id="experience-image"
              type="file"
              accept="image/*"
              hidden
            />
          </div>

          <!-- Publication -->
          <button type="button" class="publish-button">
            Publier mon expérience
          </button>

        </form>
      </div>
    </ion-content>

    <BottomNavigation />
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { IonPage, IonContent } from '@ionic/vue';
import BottomNavigation from '@/components/layout/BottomNavigation.vue';

const rating = ref(0);
</script>

<style scoped>
.publish-content {
  --background: var(--color-background);
}

.publish-container {
  padding: 30px 18px 110px;
}

/* En-tête */
.publish-header {
  margin-bottom: 30px;
}

.publish-header h1 {
  font-size: 25px;
  font-weight: 700;
  color: var(--color-text);
}

.publish-header p {
  margin-top: 7px;
  font-size: 14px;
  color: var(--color-text-secondary);
}

/* Formulaire */
.publish-form {
  display: flex;
  flex-direction: column;
  gap: 25px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.form-group > label {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text);
}

/* Champs */
.form-group input[type="text"],
.form-group textarea {
  width: 100%;
  padding: 15px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  color: var(--color-text);
  font-size: 14px;
}

.form-group input::placeholder,
.form-group textarea::placeholder {
  color: var(--color-text-muted);
}

.form-group textarea {
  resize: vertical;
  line-height: 1.6;
}

/* Étoiles */
.rating-container {
  display: flex;
  align-items: center;
  gap: 8px;
}

.rating-star {
  font-size: 32px;
  color: var(--color-border);
  cursor: pointer;
  transition: color 0.2s ease;
}

.rating-star.selected {
  color: #f5b942;
}

.rating-value {
  margin-left: 8px;
  font-size: 14px;
  color: var(--color-text-secondary);
}

/* Image */
.image-upload {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 145px;
  padding: 20px;
  background: var(--color-surface);
  border: 1px dashed var(--color-border);
  border-radius: 14px;
  cursor: pointer;
  text-align: center;
}

.upload-icon {
  font-size: 30px;
  color: var(--color-primary);
}

.image-upload strong {
  font-size: 14px;
  color: var(--color-text);
}

.image-upload span:last-child {
  font-size: 12px;
  color: var(--color-text-secondary);
}

/* Bouton */
.publish-button {
  width: 100%;
  padding: 15px;
  margin-top: 5px;
  background: var(--color-primary);
  border: none;
  border-radius: 12px;
  color: white;
  font-size: 15px;
  font-weight: 700;
  transition: background 0.2s ease;
}

.publish-button:hover {
  background: var(--color-primary-hover);
}
</style>
