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

                    <input v-model="searchQuery" type="text" placeholder="Rechercher un utilisateur..." />

                    <button v-if="searchQuery" class="clear-button" @click="searchQuery = ''"
                        aria-label="Effacer la recherche">
                        ×
                    </button>
                </div>



                <div class="search-results">
                    <p class="results-title">
                        {{ searchQuery ? 'Résultats' : 'Suggestions' }}
                    </p>

                    <UserResultCard v-for="user in filteredUsers" :key="user.id" :name="user.name"
                        :username="user.username" :avatar="user.avatar" />

                    <div v-if="filteredUsers.length === 0" class="empty-results">
                        <span>⌕</span>
                        <h3>Aucun utilisateur trouvé</h3>
                        <p>Essaie avec un autre nom d'utilisateur.</p>
                    </div>
                </div>


            </div>

        </ion-content>

        <BottomNavigation />
    </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import BottomNavigation from '@/components/layout/BottomNavigation.vue';

import { ref } from 'vue';
import UserResultCard from '@/components/UserResultCard.vue';

const users = ref([
    {
        id: 1,
        name: 'Alex Martin',
        username: 'alexmartin',
        avatar: 'https://i.pravatar.cc/100?img=12'
    },
    {
        id: 2,
        name: 'Sarah Johnson',
        username: 'sarahjohnson',
        avatar: 'https://i.pravatar.cc/100?img=47'
    },
    {
        id: 3,
        name: 'Lucas Bernard',
        username: 'lucasbernard',
        avatar: 'https://i.pravatar.cc/100?img=11'
    },
    {
        id: 4,
        name: 'Emma Wilson',
        username: 'emmawilson',
        avatar: 'https://i.pravatar.cc/100?img=44'
    },
    {
        id: 5,
        name: 'Michael Brown',
        username: 'michaelbrown',
        avatar: 'https://i.pravatar.cc/100?img=13'
    }
]);

import { computed } from 'vue';

const searchQuery = ref('');

const filteredUsers = computed(() => {
    return users.value.filter(user =>
        user.username
            .toLowerCase()
            .includes(searchQuery.value.toLowerCase())
    );
});

</script>

<style scoped>
.search-content {
    --background: var(--color-background);
}

.search-container {
    padding: 24px 18px 110px;
}

.search-header {
    margin-bottom: 28px;
}

.search-header h1 {
    font-size: 27px;
    font-weight: 700;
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
    padding: 14px 16px;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: 14px;
}

.search-icon {
    font-size: 24px;
    color: var(--color-text-secondary);
}

.search-box input {
    width: 100%;
    background: transparent;
    border: none;
    color: var(--color-text);
    font-size: 14px;
}

.search-box input::placeholder {
    color: var(--color-text-muted);
}

.results-title {
    margin-top: 28px;
    margin-bottom: 16px;
    font-size: 14px;
    font-weight: 600;
    color: var(--color-text-secondary);
}

.empty-results {
    text-align: center;
    padding: 45px 20px;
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

</style>
