<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="dark">
        <ion-buttons slot="start">
          <ion-back-button default-href="/home" />
        </ion-buttons>
        <ion-title>{{ item?.title ?? 'Fiche film' }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true">
      <div class="state" v-if="loading">
        <ion-spinner name="crescent" />
      </div>

      <div class="state" v-else-if="error">
        <ion-text color="danger"><p>{{ error }}</p></ion-text>
        <ion-button fill="outline" size="small" @click="load">Réessayer</ion-button>
      </div>

      <template v-else-if="item">
        <ion-header collapse="condense">
          <ion-toolbar>
            <ion-title size="large">{{ item.title }}</ion-title>
          </ion-toolbar>
        </ion-header>

        <div class="hero">
          <h1>{{ item.title }}</h1>
          <p class="meta">
            {{ formatYear(item.year) }} · {{ item.director }} ·
            <ion-text color="secondary">{{ formatRating(item.rating) }}</ion-text>
          </p>
          <p>{{ item.summary }}</p>
        </div>
      </template>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonPage,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
  onIonViewWillEnter,
} from '@ionic/vue'
import { ref, watch } from 'vue'
import { api } from '@/services/api'
import type { Item } from '@/types'
import { formatRating, formatYear } from '@/utils'

const props = defineProps<{ id: string }>()

const item = ref<Item | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

async function load() {
  loading.value = true
  error.value = null
  try {
    item.value = await api.getItem(props.id)
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Erreur inconnue'
  } finally {
    loading.value = false
  }
}

onIonViewWillEnter(() => {
  void load()
})

watch(() => props.id, () => {
  void load()
})
</script>

<style scoped>
.hero {
  padding: 1rem 1.5rem 2rem;
}

.hero h1 {
  margin-bottom: 0.25rem;
}

.meta {
  color: var(--ion-color-medium);
}

.state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  padding: 3rem 1.5rem;
  text-align: center;
}
</style>
