<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="dark">
        <ion-title>MovieBlog</ion-title>
        <ion-buttons slot="end">
          <ion-button :disabled="loading" @click="refresh">
            <ion-icon slot="icon-only" :icon="refreshIcon" />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true">
      <ion-refresher slot="fixed" @ionRefresh="onRefresh">
        <ion-refresher-content />
      </ion-refresher>

      <div class="state" v-if="loading && items.length === 0">
        <ion-spinner name="crescent" />
        <p>Chargement du catalogue…</p>
      </div>

      <div class="state" v-else-if="error">
        <ion-text color="danger"><p>{{ error }}</p></ion-text>
        <ion-button fill="outline" size="small" @click="refresh">Réessayer</ion-button>
      </div>

      <ion-list v-else>
        <ion-item
          v-for="item in items"
          :key="item.id"
          button
          :router-link="`/items/${item.id}`"
          :detail="true"
        >
          <ion-label>
            <h2>{{ item.title }}</h2>
            <p>
              {{ formatYear(item.year) }} · {{ item.director }}
            </p>
            <p class="summary">{{ truncate(item.summary, 100) }}</p>
          </ion-label>
          <ion-badge slot="end" color="secondary">{{ formatRating(item.rating) }}</ion-badge>
        </ion-item>
      </ion-list>

      <ion-note v-if="!loading && !error && items.length === 0" class="empty">
        Aucun film pour le moment.
      </ion-note>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonBadge,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
  onIonViewWillEnter,
} from '@ionic/vue'
import { refresh as refreshIcon } from 'ionicons/icons'
import { useItems } from '@/composables/useItems'
import { formatRating, formatYear, truncate } from '@/utils'

const { items, loading, error, refresh } = useItems()

onIonViewWillEnter(() => {
  if (items.value.length === 0) void refresh()
})

async function onRefresh(event: CustomEvent) {
  await refresh()
  ;(event.target as unknown as { complete: () => void }).complete()
}
</script>

<style scoped>
.state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  padding: 3rem 1.5rem;
  text-align: center;
}

.summary {
  color: var(--ion-color-medium);
}

.empty {
  display: block;
  padding: 2rem;
  text-align: center;
}
</style>
