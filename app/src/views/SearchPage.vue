
<template>
    <ion-page>
        <ion-content :fullscreen="true" class="search-content">

            <div class="search-container">

                <header class="search-header">
                    <h1>Recherche</h1>
                    <p>Retrouve les passionnés de cinéma.</p>
                </header>

                <div class="search-box">
                    <span class="search-icon">⌕</span>

                    <input
                        v-model="searchQuery"
                        type="text"
                        placeholder="Rechercher un utilisateur..."
                        autocomplete="off"
                    />

                    <button
                        v-if="searchQuery"
                        class="clear-button"
                        @click="searchQuery = ''"
                        aria-label="Effacer la recherche"
                    >
                        ×
                    </button>
                </div>

                <div class="search-results">

                    <p class="results-title">
                        {{ searchQuery.trim() ? 'Résultats' : 'Suggestions' }}
                    </p>

                    <p v-if="!searchQuery.trim()" class="search-hint">
                        Saisis un nom d'utilisateur pour commencer ta recherche.
                    </p>

                    <p v-else-if="isLoading" class="search-hint">
                        Recherche en cours...
                    </p>

                    <p v-else-if="errorMessage" class="search-hint error-message">
                        {{ errorMessage }}
                    </p>

                    <template v-else>
                        <UserResultCard
                            v-for="user in filteredUsers"
                            :key="user.uid"
                            :name="user.displayName"
                            :username="user.username"
                            :avatar="user.avatarUrl"
                        />

                        <div
                            v-if="filteredUsers.length === 0"
                            class="empty-results"
                        >
                            <span>⌕</span>
                            <h3>Aucun utilisateur trouvé</h3>
                            <p>Essaie avec un autre nom d'utilisateur.</p>
                        </div>
                    </template>

                </div>

            </div>

        </ion-content>

        <BottomNavigation />
    </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { ref, watch, onBeforeUnmount } from 'vue';

import BottomNavigation from '@/components/layout/BottomNavigation.vue';
import UserResultCard from '@/components/UserResultCard.vue';

import { searchUsers } from '@/services/userService';
import { useAuth } from '@/composables/useAuth';

const { currentUser } = useAuth();

const searchQuery = ref('');
const filteredUsers = ref<Awaited<ReturnType<typeof searchUsers>>>([]);

const isLoading = ref(false);
const errorMessage = ref('');

let searchTimeout: ReturnType<typeof setTimeout> | undefined;
let requestNumber = 0;

watch([searchQuery, currentUser], ([newSearchQuery]) => {
    // Annule la recherche précédente si elle est encore programmée
    if (searchTimeout) {
        clearTimeout(searchTimeout);
    }

    const term = newSearchQuery.trim();

    // Invalide les anciennes requêtes
    requestNumber++;

    if (!term) {
        filteredUsers.value = [];
        isLoading.value = false;
        errorMessage.value = '';
        return;
    }

    isLoading.value = true;
    errorMessage.value = '';

    const currentRequest = requestNumber;

    // Attend 300 ms après la dernière frappe avant de lancer la recherche
    searchTimeout = setTimeout(async () => {
        try {
            const results = await searchUsers(
                term,
                currentUser.value?.uid
            );

            // Ignore les réponses d'anciennes recherches
            if (currentRequest === requestNumber) {
                filteredUsers.value = results;
            }

        } catch (error) {
            console.error('Erreur lors de la recherche :', error);

            if (currentRequest === requestNumber) {
                errorMessage.value =
                    'Impossible de charger les utilisateurs. Vérifie ta connexion et réessaie.';
                filteredUsers.value = [];
            }

        } finally {
            if (currentRequest === requestNumber) {
                isLoading.value = false;
            }
        }
    }, 300);
});

onBeforeUnmount(() => {
    if (searchTimeout) {
        clearTimeout(searchTimeout);
    }
});
</script>

<style scoped>
.search-content {
    --background: var(--color-background);
}

.search-container {
    max-width: 760px;
    min-height: 100%;
    margin: 0 auto;
    padding: 34px 22px 130px;
}

.search-header {
    margin-bottom: 32px;
}

.search-header h1 {
    margin-bottom: 5px;
    font-size: clamp(32px, 6vw, 43px);
    font-weight: 800;
    line-height: 1.08;
    color: var(--color-text);
}

.search-header p {
    margin-top: 5px;
    font-size: 14px;
    color: var(--color-text-secondary);
}

.search-box {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 58px;
    padding: 12px 17px;
    background: var(--color-surface);
    border: 1px solid rgba(244, 241, 237, 0.16);
    border-radius: var(--radius-md);
    transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.search-box:focus-within { border-color: var(--color-primary); box-shadow: 0 0 0 3px rgba(196, 61, 79, 0.14); }

.search-icon {
    font-size: 24px;
    color: var(--color-text-secondary);
}

.search-box input {
    width: 100%;
    background: transparent;
    border: none;
    outline: none;
    color: var(--color-text);
    font-size: 14px;
}

.search-box input::placeholder {
    color: var(--color-text-muted);
}

.results-title {
    margin-top: 28px;
    margin-bottom: 13px;
    color: var(--color-text);
    font-family: var(--font-display);
    font-size: 22px;
    font-weight: 700;
}

.search-hint {
    font-size: 13px;
    color: var(--color-text-secondary);
}

.error-message {
    color: var(--color-danger);
}

.empty-results {
    text-align: center;
    padding: 54px 24px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
}

.empty-results span {
    font-size: 38px;
    color: var(--color-text-muted);
}

.empty-results h3 {
    margin-top: 12px;
    font-size: 16px;
    color: var(--color-text);
}

.empty-results p {
    margin-top: 6px;
    font-size: 13px;
    color: var(--color-text-secondary);
}

.clear-button {
    background: transparent;
    border: none;
    color: var(--color-text-secondary);
    font-size: 23px;
    line-height: 1;
    padding: 4px;
}

.clear-button:hover {
    color: var(--color-text);
}

@media (max-width: 520px) { .search-container { padding: 29px 16px 124px; } }
</style>
