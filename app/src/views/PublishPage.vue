
<template>
  <ion-page>
    <ion-content :fullscreen="true" class="publish-content">
      <div class="publish-container">
        <header class="publish-header">
          <h1>Nouvelle expérience</h1>
          <p>Partage ton ressenti après avoir regardé un film.</p>
        </header>

        <form class="publish-form" @submit.prevent="publish">
          <!-- Recherche du film -->
          <div class="form-group movie-search-group">
            <label for="movie">Rechercher un film</label>

            <input
              id="movie"
              v-model="searchTerm"
              type="text"
              autocomplete="off"
              placeholder="Ex : Interstellar"
              :disabled="saving"
            />

            <p v-if="searching" class="search-message">
              Recherche des films...
            </p>

            <p v-else-if="searchError" class="search-error" role="alert">
              {{ searchError }}
            </p>

            <div
              v-else-if="searchResults.length > 0 && !selectedMovie"
              class="movie-results"
            >
              <button
                v-for="movie in searchResults"
                :key="movie.id"
                type="button"
                class="movie-result"
                @click="selectMovie(movie)"
              >
                <MoviePoster
                  :src="movie.posterUrl"
                  :title="movie.title"
                  size="search"
                />

                <div class="result-info">
                  <strong>{{ movie.title }}</strong>

                  <span v-if="movie.releaseDate">
                    {{ movie.releaseDate.substring(0, 4) }}
                  </span>

                  <p v-if="movie.overview">
                    {{ movie.overview }}
                  </p>
                </div>
              </button>
            </div>

            <p
              v-else-if="showNoResults"
              class="search-message"
            >
              Aucun film trouvé. Essaie un autre titre.
            </p>

            <p
              v-if="!selectedMovie && searchTerm.trim().length >= 2"
              class="search-hint"
            >
              Sélectionne un film dans les résultats pour continuer.
            </p>
          </div>

          <!-- Film sélectionné -->
          <div v-if="selectedMovie" class="selected-movie">
            <MoviePoster
              :src="selectedMovie.posterUrl"
              :title="selectedMovie.title"
              size="selected"
            />

            <div class="selected-info">
              <span class="selected-label">Film sélectionné</span>
              <strong>{{ selectedMovie.title }}</strong>

              <span v-if="selectedMovie.releaseDate">
                {{ selectedMovie.releaseDate.substring(0, 4) }}
              </span>

              <button
                type="button"
                class="change-movie-button"
                @click="clearSelection"
              >
                Changer de film
              </button>
            </div>
          </div>

          <!-- Note -->
          <div class="form-group">
            <label>Ta note</label>

            <div class="rating-container">
              <button
                v-for="star in 5"
                :key="star"
                type="button"
                class="rating-star"
                :class="{ selected: star <= rating }"
                :aria-label="`Donner ${star} sur 5`"
                :aria-pressed="rating === star"
                @click="rating = star"
              >
                ★
              </button>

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
              v-model="content"
              rows="6"
              maxlength="10000"
              placeholder="Qu'as-tu pensé de ce film ? Raconte ton expérience..."
              :disabled="saving"
            ></textarea>

            <span class="character-count">
              {{ content.length }}/10000
            </span>
          </div>

          <!-- Messages -->
          <p v-if="error" class="form-error" role="alert">
            {{ error }}
          </p>

          <p v-if="success" class="form-success" role="status">
            {{ success }}
          </p>

          <!-- Publication -->
          <button
            type="submit"
            class="publish-button"
            :disabled="saving || !selectedMovie || rating === 0 || !content.trim()"
          >
            {{ saving ? 'Publication...' : 'Publier mon expérience' }}
          </button>
        </form>
      </div>
    </ion-content>

    <BottomNavigation />
  </ion-page>
</template>

<script setup lang="ts">
import { ref, watch, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import { IonPage, IonContent } from '@ionic/vue';

import BottomNavigation from '@/components/layout/BottomNavigation.vue';
import MoviePoster from '@/components/common/MoviePoster.vue';
import { createExperience } from '@/services/experienceService';
import { searchMovies } from '@/services/movieService';
import type { MovieSearchResult } from '@/services/movieService';

const router = useRouter();

const searchTerm = ref('');
const searchResults = ref<MovieSearchResult[]>([]);
const selectedMovie = ref<MovieSearchResult | null>(null);

const rating = ref(0);
const content = ref('');

const searching = ref(false);
const searchError = ref('');
const error = ref('');
const success = ref('');
const saving = ref(false);
const showNoResults = ref(false);

let searchTimeout: ReturnType<typeof setTimeout> | undefined;
let searchRequestId = 0;

watch(searchTerm, (value) => {
  // Une nouvelle saisie invalide la sélection précédente.
  if (selectedMovie.value && value.trim() !== selectedMovie.value.title) {
    selectedMovie.value = null;
  }

  if (searchTimeout) {
    clearTimeout(searchTimeout);
  }

  const query = value.trim();
  const requestId = ++searchRequestId;

  searchResults.value = [];
  searchError.value = '';
  showNoResults.value = false;

  if (query.length < 2) {
    searching.value = false;
    return;
  }

  searching.value = true;

  // Temporisation pour éviter une requête à chaque caractère.
  searchTimeout = setTimeout(async () => {
    try {
      const results = await searchMovies(query);

      if (requestId !== searchRequestId) {
        return;
      }

      searchResults.value = results;
      showNoResults.value = results.length === 0;
    } catch (cause) {
      if (requestId !== searchRequestId) {
        return;
      }

      searchError.value =
        cause instanceof Error
          ? cause.message
          : 'La recherche des films a échoué.';
    } finally {
      if (requestId === searchRequestId) {
        searching.value = false;
      }
    }
  }, 350);
});

function selectMovie(movie: MovieSearchResult): void {
  selectedMovie.value = movie;
  searchTerm.value = movie.title;
  searchResults.value = [];
  searchError.value = '';
  showNoResults.value = false;
}

function clearSelection(): void {
  selectedMovie.value = null;
  searchTerm.value = '';
  searchResults.value = [];
  searchError.value = '';
  showNoResults.value = false;
}

async function publish(): Promise<void> {
  if (saving.value) {
    return;
  }

  error.value = '';
  success.value = '';

  if (!selectedMovie.value) {
    error.value = 'Sélectionne un film dans les résultats.';
    return;
  }

  if (rating.value < 1 || rating.value > 5) {
    error.value = 'Attribue une note à ce film.';
    return;
  }

  if (!content.value.trim()) {
    error.value = 'Raconte ton expérience avant de publier.';
    return;
  }

  saving.value = true;

  try {
    const movie = selectedMovie.value;

    await createExperience({
      title: movie.title,
      content: content.value,
      rating: rating.value,

      tmdbId: movie.id,
      originalTitle: movie.originalTitle,
      overview: movie.overview,
      releaseDate: movie.releaseDate,
      posterPath: movie.posterPath,
      backdropPath: movie.backdropPath,
      posterUrl: movie.posterUrl,
      backdropUrl: movie.backdropUrl,
      genreIds: movie.genreIds,
      originalLanguage: movie.originalLanguage,
      voteAverage: movie.voteAverage,
    });

    success.value = 'Ton expérience a été publiée.';
    await router.push('/profile');
  } catch (cause) {
    error.value =
      cause instanceof Error
        ? cause.message
        : 'La publication a échoué.';
  } finally {
    saving.value = false;
  }
}

onBeforeUnmount(() => {
  if (searchTimeout) {
    clearTimeout(searchTimeout);
  }

  searchRequestId++;
});
</script>

<style scoped>
.publish-content {
  --background: var(--color-background);
}

.publish-container {
  max-width: 720px;
  min-height: 100%;
  margin: 0 auto;
  padding: 38px 22px 130px;
}

.publish-header {
  margin-bottom: 30px;
  padding-bottom: 24px;
  border-bottom: 1px solid rgba(244, 241, 237, 0.1);
}

.publish-header h1 {
  margin-bottom: 5px;
  font-size: clamp(34px, 6vw, 48px);
  line-height: 1.1;
  color: var(--color-text);
}

.publish-header p {
  margin-top: 7px;
  font-size: 14px;
  color: var(--color-text-secondary);
}

.publish-form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.form-group > label {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text);
}

.form-group input[type="text"],
.form-group textarea {
  width: 100%;
  padding: 14px 16px;
  background: var(--color-surface);
  border: 1px solid rgba(244, 241, 237, 0.16);
  border-radius: var(--radius-md);
  color: var(--color-text);
  font-size: 14px;
}

.form-group input[type="text"]:focus,
.form-group textarea:focus { border-color: var(--color-primary); box-shadow: 0 0 0 3px rgba(196, 61, 79, 0.16); }

.form-group input::placeholder,
.form-group textarea::placeholder {
  color: var(--color-text-muted);
}

.form-group textarea {
  resize: vertical;
  line-height: 1.6;
}

.movie-search-group {
  position: relative;
}

.search-message,
.search-hint {
  font-size: 12px;
  color: var(--color-text-secondary);
}

.search-error,
.form-error {
  font-size: 13px;
  color: var(--color-danger);
}

.movie-results {
  display: flex;
  flex-direction: column;
  max-height: 360px;
  overflow-y: auto;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: 0 16px 35px rgba(0, 0, 0, 0.22);
}

.movie-result {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  width: 100%;
  padding: 12px;
  border: none;
  border-bottom: 1px solid var(--color-border);
  background: transparent;
  color: var(--color-text);
  text-align: left;
  cursor: pointer;
  transition: background 0.15s ease;
}
.movie-result:hover { background: var(--color-surface-hover); }

.movie-result:last-child {
  border-bottom: none;
}

.result-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.result-info strong {
  font-size: 14px;
}

.result-info > span {
  font-size: 12px;
  color: var(--color-text-secondary);
}

.result-info p {
  display: -webkit-box;
  overflow: hidden;
  margin: 0;
  color: var(--color-text-secondary);
  font-size: 12px;
  line-height: 1.4;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.selected-movie {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 14px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
}

.selected-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 7px;
  min-width: 0;
}

.selected-label {
  font-size: 11px;
  color: var(--color-primary-hover);
  font-weight: 700;
  letter-spacing: 0.02em;
}

.selected-info strong {
  color: var(--color-text);
  font-size: 16px;
}

.selected-info > span:not(.selected-label) {
  color: var(--color-text-secondary);
  font-size: 13px;
}

.change-movie-button {
  margin-top: 5px;
  padding: 7px 0;
  border: none;
  background: transparent;
  color: var(--color-primary);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.rating-container {
  display: flex;
  align-items: center;
  gap: 8px;
}

.rating-star {
  padding: 0;
  border: none;
  background: transparent;
  font-size: 32px;
  color: #52616a;
  cursor: pointer;
  transition: color 0.2s ease;
}

.rating-star.selected {
  color: var(--color-gold);
}

.rating-value {
  margin-left: 8px;
  font-size: 14px;
  color: var(--color-text-secondary);
}

.character-count {
  align-self: flex-end;
  font-size: 11px;
  color: var(--color-text-muted);
}

.form-success {
  font-size: 13px;
  color: #269b65;
}

.publish-button {
  width: 100%;
  padding: 15px;
  margin-top: 5px;
  background: var(--color-primary);
  border: none;
  border-radius: var(--radius-md);
  color: #ffffff;
  font-size: 15px;
  font-weight: 700;
  transition: background 0.2s ease;
}

.publish-button:hover:not(:disabled) {
  background: var(--color-primary-hover);
}

.publish-button:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

@media (max-width: 520px) { .publish-container { padding: 30px 16px 125px; } .selected-movie { align-items: flex-start; } }
</style>
