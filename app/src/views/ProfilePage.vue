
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

            <button
              v-if="!isOwner && currentUser"
              class="edit-profile-button follow-button"
              type="button"
              :disabled="followLoading"
              @click="toggleFollow"
            >
              {{
                followLoading
                  ? 'Chargement...'
                  : following
                    ? 'Ne plus suivre'
                    : 'Suivre'
              }}
            </button>

            <p v-if="followError" class="form-message error-message" role="alert">
              {{ followError }}
            </p>

            <p v-if="editSuccess" class="form-message success-message" role="status">
              {{ editSuccess }}
            </p>
          </header>

          <ProfileEditForm
            v-if="isOwner && isEditing"
            v-model:display-name="draftDisplayName"
            v-model:bio="draftBio"
            :avatar-url="profile.avatarUrl"
            :avatar-preview-url="avatarPreviewUrl"
            :avatar-initial="avatarInitial"
            :avatar-failed="avatarFailed"
            :remove-avatar="removeAvatar"
            :has-selected-avatar="Boolean(selectedAvatarFile)"
            :is-saving="isSaving"
            :error="editError"
            :success="editSuccess"
            @avatar-selected="handleAvatarSelection"
            @remove-avatar="markAvatarForRemoval"
            @submit="saveProfile"
            @cancel="cancelEdit"
          />

          <section class="profile-experiences" aria-labelledby="experiences-title">
            <h2 id="experiences-title">Expériences</h2>

            <div v-if="profileStats" class="profile-stats">
              <span>{{ profileStats.experienceCount }} expériences</span>
              <button type="button" @click="openFollowList('followers')">
                {{ profileStats.followerCount }} abonnés
              </button>
              <button type="button" @click="openFollowList('following')">
                {{ profileStats.followingCount }} abonnements
              </button>
            </div>

            <div v-if="experiencesLoading" class="empty-experiences" role="status">
              Chargement des expériences...
            </div>

            <p
              v-else-if="experiencesError"
              class="form-message error-message"
              role="alert"
            >
              {{ experiencesError }}
            </p>

            <template v-else-if="experiences.length">
              <ExperienceItem
                v-for="experience in experiences"
                :key="experience.id"
                :experience="experience"
                :is-owner="isOwner"
                :is-busy="experienceBusy"
                @edit="editExperience(
                  $event.id,
                  $event.title,
                  $event.content,
                  $event.rating
                )"
                @remove="removeExperience"
              />

              <button
                v-if="experiencesHasMore"
                type="button"
                :disabled="experiencesLoadingMore"
                @click="loadMoreExperiences"
              >
                {{ experiencesLoadingMore ? 'Chargement...' : 'Voir plus' }}
              </button>
            </template>

            <div v-else class="empty-experiences">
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

import ExperienceItem from '@/components/experience/ExperienceItem.vue';
import BottomNavigation from '@/components/layout/BottomNavigation.vue';
import ProfileEditForm from '@/components/profile/ProfileEditForm.vue';
import { useAuth } from '@/composables/useAuth';

import {
  deleteAvatar,
  discardUploadedAvatar,
  uploadAvatar,
} from '@/services/avatarService';

import {
  getUserProfileByUid,
  getUserProfileByUsername,
  updateUserProfile,
} from '@/services/userService';

import {
  deleteExperience as deleteExperienceRecord,
  getUserExperiences,
  getUserExperienceCount,
  updateExperience as updateExperienceRecord,
} from '@/services/experienceService';

import {
  followUser,
  getFollowCounts,
  isFollowing,
  unfollowUser,
} from '@/services/followService';

import type { UserSearchResult } from '@/types/user';
import type { Experience } from '@/types/experience';
import type {
  QueryDocumentSnapshot,
  DocumentData,
} from 'firebase/firestore';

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

const experiences = ref<Experience[]>([]);
const experiencesLoading = ref(false);
const experiencesLoadingMore = ref(false);
const experiencesHasMore = ref(false);
const experiencesError = ref('');
const experienceBusy = ref(false);

const experienceCursor =
  ref<QueryDocumentSnapshot<DocumentData> | null>(null);

const profileStats = ref<{
  experienceCount: number;
  followerCount: number;
  followingCount: number;
} | null>(null);

const following = ref(false);
const followLoading = ref(false);
const followError = ref('');

const isOwner = computed(() =>
  Boolean(profile.value && currentUser.value?.uid === profile.value.uid)
);

const avatarInitial = computed(() =>
  profile.value?.displayName.trim().charAt(0).toLocaleUpperCase() || '?'
);

// Chargement des expériences avec pagination.
async function loadExperiences(
  uid: string,
  append = false
): Promise<void> {
  if (append) {
    experiencesLoadingMore.value = true;
  } else {
    experiencesLoading.value = true;
    experiencesError.value = '';
    experiences.value = [];
    experienceCursor.value = null;
  }

  try {
    const page = await getUserExperiences(
      uid,
      append ? experienceCursor.value : null
    );

    experiences.value = append
      ? [...experiences.value, ...page.items]
      : page.items;

    experienceCursor.value = page.cursor;
    experiencesHasMore.value = page.hasMore;
  } catch (cause) {
    experiencesError.value =
      cause instanceof Error
        ? cause.message
        : 'Impossible de charger les expériences.';
  } finally {
    experiencesLoading.value = false;
    experiencesLoadingMore.value = false;
  }
}

async function loadMoreExperiences(): Promise<void> {
  if (profile.value && !experiencesLoadingMore.value) {
    await loadExperiences(profile.value.uid, true);
  }
}

function openFollowList(relation: 'followers' | 'following'): void {
  if (!profile.value) return;

  void router.push({
    name: relation === 'followers' ? 'Followers' : 'Following',
    params: { username: profile.value.username },
  });
}

// Chargement des statistiques sociales et du nombre total d'expériences.
async function refreshSocial(uid: string): Promise<void> {
  followError.value = '';

  try {
    const [counts, experienceCount, followingState] = await Promise.all([
      getFollowCounts(uid),
      getUserExperienceCount(uid),
      currentUser.value && currentUser.value.uid !== uid
        ? isFollowing(uid)
        : Promise.resolve(false),
    ]);

    profileStats.value = {
      ...counts,
      experienceCount,
    };

    following.value = followingState;
  } catch (cause) {
    followError.value =
      cause instanceof Error
        ? cause.message
        : 'Impossible de charger les statistiques du profil.';
  }
}

// Suivre ou ne plus suivre un utilisateur.
async function toggleFollow(): Promise<void> {
  if (!profile.value || followLoading.value || !currentUser.value) {
    return;
  }

  followLoading.value = true;
  followError.value = '';

  try {
    if (following.value) {
      await unfollowUser(profile.value.uid);
    } else {
      await followUser(profile.value.uid);
    }

    await refreshSocial(profile.value.uid);
  } catch (cause) {
    followError.value =
      cause instanceof Error
        ? cause.message
        : 'Action impossible.';
  } finally {
    followLoading.value = false;
  }
}

// Modifier une expérience.
async function editExperience(
  id: string,
  oldTitle: string,
  oldContent: string,
  oldRating: number
): Promise<void> {
  const title = window.prompt('Titre du film', oldTitle);
  if (title === null) return;

  const content = window.prompt('Ton expérience', oldContent);
  if (content === null) return;

  const rating = Number(
    window.prompt('Note de 1 à 5', String(oldRating))
  );

  experienceBusy.value = true;

  try {
    await updateExperienceRecord(id, {
      title,
      content,
      rating,
    });

    await loadExperiences(profile.value!.uid);
    await refreshSocial(profile.value!.uid);
  } catch (cause) {
    experiencesError.value =
      cause instanceof Error
        ? cause.message
        : 'Modification impossible.';
  } finally {
    experienceBusy.value = false;
  }
}

// Supprimer une expérience.
async function removeExperience(id: string): Promise<void> {
  if (
    !profile.value ||
    experienceBusy.value ||
    !window.confirm('Supprimer cette expérience ?')
  ) {
    return;
  }

  experienceBusy.value = true;

  try {
    await deleteExperienceRecord(id);
    await loadExperiences(profile.value.uid);
    await refreshSocial(profile.value.uid);
  } catch (cause) {
    experiencesError.value =
      cause instanceof Error
        ? cause.message
        : 'Suppression impossible.';
  } finally {
    experienceBusy.value = false;
  }
}

// Ouvrir ou fermer le formulaire de modification.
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
  if (avatarPreviewUrl.value) {
    URL.revokeObjectURL(avatarPreviewUrl.value);
  }

  avatarPreviewUrl.value = '';
  selectedAvatarFile.value = null;
}

function handleAvatarSelection(file: File | null): void {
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

// Enregistrer les modifications du profil.
async function saveProfile(): Promise<void> {
  if (!profile.value || !isOwner.value || isSaving.value) {
    return;
  }

  editError.value = '';
  editSuccess.value = '';
  isSaving.value = true;

  let uploadedAvatarUrl: string | null = null;

  try {
    const oldAvatarUrl = profile.value.avatarUrl;
    let nextAvatarUrl = oldAvatarUrl;

    if (selectedAvatarFile.value) {
      uploadedAvatarUrl = await uploadAvatar(
        profile.value.uid,
        selectedAvatarFile.value
      );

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
        console.error(
          'Le profil est à jour, mais l’ancien avatar reste dans Supabase :',
          cleanupError
        );

        editSuccess.value =
          'Profil mis à jour. L’ancien avatar n’a pas pu être supprimé ; réessaie plus tard.';
      }
    }

    clearSelectedAvatar();
    removeAvatar.value = false;
  } catch (error) {
    if (
      uploadedAvatarUrl &&
      profile.value?.avatarUrl !== uploadedAvatarUrl
    ) {
      try {
        await discardUploadedAvatar(
          profile.value.uid,
          uploadedAvatarUrl
        );
      } catch (cleanupError) {
        console.error(
          'Impossible de nettoyer le nouvel avatar après l’échec :',
          cleanupError
        );
      }
    }

    console.error(
      'Erreur lors de la modification du profil :',
      error
    );

    editError.value =
      error instanceof Error
        ? error.message
        : 'Impossible d’enregistrer les modifications. Réessaie.';
  } finally {
    isSaving.value = false;
  }
}

// Chargement du profil selon l'URL ou l'utilisateur connecté.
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
    profileStats.value = null;
    following.value = false;
    followError.value = '';

    experiences.value = [];
    experiencesHasMore.value = false;
    experienceCursor.value = null;

    clearSelectedAvatar();
    removeAvatar.value = false;
    avatarFailed.value = false;

    try {
      const routeUsername = Array.isArray(username)
        ? username[0]
        : username;

      const loadedProfile = routeUsername
        ? await getUserProfileByUsername(routeUsername)
        : currentUser.value
          ? await getUserProfileByUid(currentUser.value.uid)
          : null;

      if (currentRequest === requestId) {
        profile.value = loadedProfile;

        if (loadedProfile) {
          await Promise.all([
            loadExperiences(loadedProfile.uid),
            refreshSocial(loadedProfile.uid),
          ]);
        }

        if (route.path === '/profile' && !routeUsername && loadedProfile) {
          void router.replace({
            name: 'Profile',
            params: {
              username: loadedProfile.username,
            },
          });
        }
      }
    } catch (error) {
      console.error(
        'Erreur lors du chargement du profil :',
        error
      );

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
  max-width: 760px;
  min-height: 100%;
  margin: 0 auto;
  padding: 36px 22px 130px;
}

.profile-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 14px 0 30px;
  border-bottom: 1px solid rgba(244, 241, 237, 0.1);
  text-align: center;
}

.profile-avatar {
  display: grid;
  width: 108px;
  height: 108px;
  place-items: center;
  overflow: hidden;
  border: 2px solid rgba(196, 61, 79, 0.68);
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

.profile-eyebrow {
  margin-top: 18px;
  color: var(--color-primary-hover);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.03em;
}

.profile-header h1 {
  margin-top: 13px;
  color: var(--color-text);
  font-size: clamp(34px, 6vw, 46px);
  line-height: 1.08;
}

.profile-eyebrow + h1 {
  margin-top: 6px;
}

.profile-username {
  margin-top: 5px;
  color: var(--color-text-secondary);
  font-size: 14px;
}

.profile-bio {
  margin-top: 12px;
  color: var(--color-text-secondary);
  font-size: 14px;
  line-height: 1.5;
  white-space: pre-wrap;
}

.edit-profile-button {
  margin-top: 20px;
  padding: 10px 18px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background: var(--color-surface);
  color: var(--color-text);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.edit-profile-button:hover {
  background: var(--color-surface-hover);
}

.follow-button {
  min-width: 150px;
}

.follow-button:disabled {
  cursor: wait;
  opacity: 0.65;
}

.success-message {
  color: var(--color-success);
}

.form-message {
  font-size: 13px;
}

.profile-experiences {
  margin-top: 30px;
}

.profile-experiences h2 {
  color: var(--color-text);
  font-size: 29px;
}

.profile-stats {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  gap: 8px 18px;
  margin-top: 11px;
  margin-bottom: 20px;
  color: var(--color-text-secondary);
  font-size: 13px;
}

.profile-stats button {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-primary-hover);
  font-size: 13px;
  cursor: pointer;
}

.empty-experiences,
.profile-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 52px 24px;
  border: 1px solid rgba(244, 241, 237, 0.1);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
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
  color: var(--color-danger);
}

@media (max-width: 520px) { .profile-container { padding: 29px 16px 124px; } }
</style>
