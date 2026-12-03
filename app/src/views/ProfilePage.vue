<template>
  <ion-page>
    <ion-content :fullscreen="true" class="profile-content">
      <main class="profile-container">
        <div v-if="isLoading" class="profile-state" role="status">
          Chargement du profil...
        </div>

        <div v-else-if="errorMessage" class="profile-state error-message" role="alert">
          <h1>Profil indisponible</h1>
          <p>{{ errorMessage }}</p>
        </div>

        <div v-else-if="!profile" class="profile-state">
          <h1>Profil introuvable</h1>
          <p>Ce profil n’existe pas ou n’est plus disponible.</p>
        </div>

        <template v-else>
          <header class="profile-header">
            <div class="profile-avatar" aria-label="Avatar">
              <img
                v-if="profile.avatarUrl && !avatarFailed"
                :src="profile.avatarUrl"
                :alt="`Avatar de ${profile.displayName}`"
                referrerpolicy="no-referrer"
                @error="avatarFailed = true"
              />
              <span v-else aria-hidden="true">{{ avatarInitial }}</span>
            </div>

            <p v-if="isOwner" class="profile-eyebrow">Mon profil</p>
            <h1>{{ profile.displayName }}</h1>
            <span class="profile-username">@{{ profile.username }}</span>
            <p v-if="profile.bio" class="profile-bio">{{ profile.bio }}</p>

            <button
              v-if="isOwner"
              class="edit-profile-button"
              type="button"
              @click="toggleEditForm"
            >
              {{ isEditing ? 'Fermer' : 'Modifier le profil' }}
            </button>
            <p v-if="editSuccess" class="form-message success-message" role="status">
              {{ editSuccess }}
            </p>
          </header>

          <form
            v-if="isOwner && isEditing"
            class="edit-profile-form"
            @submit.prevent="saveProfile"
          >
            <h2>Modifier mon profil</h2>

            <label for="display-name">Nom affiché</label>
            <input
              id="display-name"
              v-model="draftDisplayName"
              type="text"
              maxlength="80"
              autocomplete="name"
              required
            />

            <label for="bio">Bio</label>
            <textarea id="bio" v-model="draftBio" rows="4" maxlength="500" placeholder="Présente-toi en quelques mots..." />
            <p class="field-hint">500 caractères maximum. Ce texte sera visible sur ton profil public.</p>

            <label for="avatar-file">Photo de profil</label>
            <div class="avatar-editor">
              <div class="avatar-preview" aria-label="Aperçu de l’avatar">
                <img v-if="avatarPreviewUrl" :src="avatarPreviewUrl" alt="Aperçu de la photo sélectionnée" />
                <img
                  v-else-if="profile.avatarUrl && !avatarFailed && !removeAvatar"
                  :src="profile.avatarUrl"
                  :alt="`Avatar actuel de ${profile.displayName}`"
                />
                <span v-else aria-hidden="true">{{ avatarInitial }}</span>
              </div>
              <div class="avatar-editor-actions">
                <input
                  id="avatar-file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  :disabled="isSaving"
                  @change="handleAvatarSelection"
                />
                <button
                  v-if="profile.avatarUrl || selectedAvatarFile"
                  class="remove-avatar-button"
                  type="button"
                  :disabled="isSaving"
                  @click="markAvatarForRemoval"
                >
                  Retirer la photo
                </button>
              </div>
            </div>
            <p class="field-hint">JPEG, PNG ou WebP, 5 Mo maximum. Laisse la sélection vide pour garder l’avatar actuel.</p>

            <p v-if="editError" class="form-message error-message" role="alert">
              {{ editError }}
            </p>
            <p v-if="editSuccess" class="form-message success-message" role="status">
              {{ editSuccess }}
            </p>

            <div class="form-actions">
              <button
                class="cancel-button"
                type="button"
                :disabled="isSaving"
                @click="cancelEdit"
              >
                Annuler
              </button>
              <button class="save-button" type="submit" :disabled="isSaving">
                {{ isSaving ? 'Enregistrement...' : 'Enregistrer' }}
              </button>
            </div>
          </form>

          <section class="profile-experiences" aria-labelledby="experiences-title">
            <h2 id="experiences-title">Expériences</h2>
            <div class="empty-experiences">
              <span class="empty-icon" aria-hidden="true">🎬</span>
              <h3>Aucune expérience publiée</h3>
              <p>Les expériences de cinéma apparaîtront ici.</p>
            </div>
          </section>
        </template>
      </main>
    </ion-content>

    <BottomNavigation />
  </ion-page>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { IonContent, IonPage } from '@ionic/vue';
import { useRoute, useRouter } from 'vue-router';

import BottomNavigation from '@/components/layout/BottomNavigation.vue';
import { useAuth } from '@/composables/useAuth';
import { deleteAvatar, discardUploadedAvatar, uploadAvatar } from '@/services/avatarService';
import {
  getUserProfileByUid,
  getUserProfileByUsername,
  updateUserProfile,
} from '@/services/userService';
import type { UserSearchResult } from '@/types/user';

const route = useRoute();
const router = useRouter();
const { currentUser } = useAuth();

const profile = ref<UserSearchResult | null>(null);
const isLoading = ref(true);
const errorMessage = ref('');
const avatarFailed = ref(false);
const isEditing = ref(false);
const isSaving = ref(false);
const draftDisplayName = ref('');
const draftBio = ref('');
const selectedAvatarFile = ref<File | null>(null);
const avatarPreviewUrl = ref('');
const removeAvatar = ref(false);
const editError = ref('');
const editSuccess = ref('');

const isOwner = computed(() =>
  Boolean(profile.value && currentUser.value?.uid === profile.value.uid)
);

const avatarInitial = computed(() =>
  profile.value?.displayName.trim().charAt(0).toLocaleUpperCase() || '?'
);

function toggleEditForm(): void {
  if (!profile.value || !isOwner.value) return;

  if (isEditing.value) {
    cancelEdit();
    return;
  }

  draftDisplayName.value = profile.value.displayName;
  draftBio.value = profile.value.bio ?? '';
  clearSelectedAvatar();
  removeAvatar.value = false;
  editError.value = '';
  editSuccess.value = '';
  isEditing.value = true;
}

function cancelEdit(): void {
  clearSelectedAvatar();
  removeAvatar.value = false;
  isEditing.value = false;
  editError.value = '';
  editSuccess.value = '';
}

function clearSelectedAvatar(): void {
  if (avatarPreviewUrl.value) URL.revokeObjectURL(avatarPreviewUrl.value);
  avatarPreviewUrl.value = '';
  selectedAvatarFile.value = null;
}

function handleAvatarSelection(event: Event): void {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  clearSelectedAvatar();
  if (!file) return;
  selectedAvatarFile.value = file;
  avatarPreviewUrl.value = URL.createObjectURL(file);
  removeAvatar.value = false;
  editError.value = '';
}

function markAvatarForRemoval(): void {
  clearSelectedAvatar();
  removeAvatar.value = true;
}

async function saveProfile(): Promise<void> {
  if (!profile.value || !isOwner.value || isSaving.value) return;

  editError.value = '';
  editSuccess.value = '';
  isSaving.value = true;
  let uploadedAvatarUrl: string | null = null;

  try {
    const oldAvatarUrl = profile.value.avatarUrl;
    let nextAvatarUrl = oldAvatarUrl;

    if (selectedAvatarFile.value) {
      uploadedAvatarUrl = await uploadAvatar(profile.value.uid, selectedAvatarFile.value);
      nextAvatarUrl = uploadedAvatarUrl;
    } else if (removeAvatar.value) {
      nextAvatarUrl = null;
    }

    const updates = {
      displayName: draftDisplayName.value,
      avatarUrl: nextAvatarUrl,
      bio: draftBio.value,
    };

    await updateUserProfile(profile.value.uid, updates);
    profile.value = {
      ...profile.value,
      displayName: updates.displayName.trim(),
      avatarUrl: updates.avatarUrl,
      bio: updates.bio.trim(),
    };
    avatarFailed.value = false;
    editSuccess.value = 'Ton profil a été mis à jour.';
    isEditing.value = false;

    if (oldAvatarUrl && oldAvatarUrl !== updates.avatarUrl) {
      try {
        await deleteAvatar(profile.value.uid, oldAvatarUrl);
      } catch (cleanupError) {
        console.error('Le profil est à jour, mais l’ancien avatar reste dans Supabase :', cleanupError);
        editSuccess.value = 'Profil mis à jour. L’ancien avatar n’a pas pu être supprimé ; réessaie plus tard.';
      }
    }
    clearSelectedAvatar();
    removeAvatar.value = false;
  } catch (error) {
    if (uploadedAvatarUrl && profile.value?.avatarUrl !== uploadedAvatarUrl) {
      try {
        await discardUploadedAvatar(profile.value.uid, uploadedAvatarUrl);
      } catch (cleanupError) {
        console.error('Impossible de nettoyer le nouvel avatar après l’échec :', cleanupError);
      }
    }
    console.error('Erreur lors de la modification du profil :', error);
    editError.value = error instanceof Error
      ? error.message
      : 'Impossible d’enregistrer les modifications. Réessaie.';
  } finally {
    isSaving.value = false;
  }
}

let requestId = 0;

watch(
  [() => route.params.username, currentUser],
  async ([username]) => {
    const currentRequest = ++requestId;
    isLoading.value = true;
    errorMessage.value = '';
    isEditing.value = false;
    editError.value = '';
    editSuccess.value = '';
    profile.value = null;
    clearSelectedAvatar();
    removeAvatar.value = false;
    avatarFailed.value = false;

    try {
      const routeUsername = Array.isArray(username) ? username[0] : username;
      const loadedProfile = routeUsername
        ? await getUserProfileByUsername(routeUsername)
        : currentUser.value
          ? await getUserProfileByUid(currentUser.value.uid)
          : null;

      if (currentRequest === requestId) {
        profile.value = loadedProfile;

        if (!routeUsername && loadedProfile) {
          void router.replace({
            name: 'Profile',
            params: { username: loadedProfile.username },
          });
        }
      }
    } catch (error) {
      console.error('Erreur lors du chargement du profil :', error);
      if (currentRequest === requestId) {
        errorMessage.value =
          'Impossible de charger ce profil. Vérifie ta connexion et réessaie.';
      }
    } finally {
      if (currentRequest === requestId) {
        isLoading.value = false;
      }
    }
  },
  { immediate: true }
);
</script>

<style scoped>
.profile-content {
  --background: var(--color-background);
}

.profile-container {
  max-width: 620px;
  min-height: 100%;
  margin: 0 auto;
  padding: 32px 18px 110px;
}

.profile-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px 0 30px;
  border-bottom: 1px solid var(--color-border);
  text-align: center;
}

.profile-avatar {
  display: grid;
  width: 108px;
  height: 108px;
  place-items: center;
  overflow: hidden;
  border: 3px solid var(--color-primary);
  border-radius: 50%;
  background: var(--color-surface);
  color: var(--color-text);
  font-size: 40px;
  font-weight: 700;
}

.profile-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-editor {
  display: flex;
  align-items: center;
  gap: 16px;
}

.avatar-preview {
  display: grid;
  width: 72px;
  height: 72px;
  flex: 0 0 72px;
  place-items: center;
  overflow: hidden;
  border: 2px solid var(--color-border);
  border-radius: 50%;
  background: var(--color-background);
  color: var(--color-text);
  font-size: 28px;
  font-weight: 700;
}

.avatar-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-editor-actions {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 9px;
  min-width: 0;
}

.avatar-editor-actions input {
  padding: 0;
  border: 0;
  background: transparent;
}

.remove-avatar-button {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-text-secondary);
  text-decoration: underline;
}

.profile-eyebrow {
  margin-top: 18px;
  color: var(--color-primary);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.profile-header h1 {
  margin-top: 16px;
  color: var(--color-text);
  font-size: 24px;
  font-weight: 700;
}

.profile-eyebrow + h1 {
  margin-top: 6px;
}

.profile-username {
  margin-top: 5px;
  color: var(--color-text-secondary);
  font-size: 14px;
}

.edit-profile-button {
  margin-top: 20px;
  padding: 10px 18px;
  border: 1px solid var(--color-border);
  border-radius: 10px;
  background: var(--color-surface);
  color: var(--color-text);
  font-size: 14px;
  font-weight: 600;
}

.edit-profile-button:hover,
.cancel-button:hover {
  background: var(--color-surface-hover);
}

.edit-profile-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 24px;
  padding: 18px;
  border: 1px solid var(--color-border);
  border-radius: 14px;
  background: var(--color-surface);
}

.edit-profile-form h2 {
  margin-bottom: 4px;
  color: var(--color-text);
  font-size: 18px;
}

.edit-profile-form label {
  margin-top: 6px;
  color: var(--color-text);
  font-size: 13px;
  font-weight: 600;
}

.edit-profile-form input,
.edit-profile-form textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid var(--color-border);
  border-radius: 9px;
  background: var(--color-background);
  color: var(--color-text);
  font-size: 14px;
}

.edit-profile-form textarea {
  resize: vertical;
  font: inherit;
  line-height: 1.5;
}

.edit-profile-form input:focus {
  border-color: var(--color-primary);
}

.field-hint {
  color: var(--color-text-secondary);
  font-size: 12px;
  line-height: 1.4;
}

.form-message {
  font-size: 13px;
}

.success-message {
  color: #80d49b;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 8px;
}

.form-actions button {
  padding: 10px 14px;
  border: 0;
  border-radius: 9px;
  font-size: 14px;
  font-weight: 600;
}

.form-actions button:disabled {
  cursor: wait;
  opacity: 0.65;
}

.cancel-button {
  background: var(--color-surface-hover);
  color: var(--color-text);
}

.save-button {
  background: var(--color-primary);
  color: white;
}

.profile-experiences {
  margin-top: 28px;
}

.profile-experiences h2 {
  color: var(--color-text);
  font-size: 19px;
  font-weight: 700;
}

.empty-experiences,
.profile-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 42px 18px;
  color: var(--color-text-secondary);
  text-align: center;
}

.empty-icon {
  margin-bottom: 12px;
  font-size: 32px;
}

.empty-experiences h3,
.profile-state h1 {
  color: var(--color-text);
  font-size: 16px;
  font-weight: 700;
}

.empty-experiences p,
.profile-state p {
  margin-top: 7px;
  font-size: 14px;
  line-height: 1.5;
}

.error-message {
  color: #ffb4b4;
}
</style>
