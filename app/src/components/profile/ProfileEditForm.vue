<template>
  <form class="edit-profile-form" @submit.prevent="$emit('submit')">
    <h2>Modifier mon profil</h2>

    <label for="display-name">Nom affiché</label>
    <input
      id="display-name"
      v-model="displayName"
      type="text"
      maxlength="80"
      autocomplete="name"
      required
    />

    <label for="bio">Bio</label>
    <textarea
      id="bio"
      v-model="bio"
      rows="4"
      maxlength="500"
      placeholder="Présente-toi en quelques mots..."
    />
    <p class="field-hint">
      500 caractères maximum. Ce texte sera visible sur ton profil public.
    </p>

    <label for="avatar-file">Photo de profil</label>
    <div class="avatar-editor">
      <div class="avatar-preview" aria-label="Aperçu de l’avatar">
        <img
          v-if="avatarPreviewUrl"
          :src="avatarPreviewUrl"
          alt="Aperçu de la photo sélectionnée"
        />
        <img
          v-else-if="avatarUrl && !avatarFailed && !removeAvatar"
          :src="avatarUrl"
          alt="Avatar actuel"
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
          v-if="avatarUrl || hasSelectedAvatar"
          class="remove-avatar-button"
          type="button"
          :disabled="isSaving"
          @click="$emit('remove-avatar')"
        >
          Retirer la photo
        </button>
      </div>
    </div>

    <p class="field-hint">
      JPEG, PNG ou WebP, 5 Mo maximum. Laisse la sélection vide pour garder l’avatar actuel.
    </p>

    <p v-if="error" class="form-message error-message" role="alert">
      {{ error }}
    </p>

    <p v-if="success" class="form-message success-message" role="status">
      {{ success }}
    </p>

    <div class="form-actions">
      <button
        class="cancel-button"
        type="button"
        :disabled="isSaving"
        @click="$emit('cancel')"
      >
        Annuler
      </button>

      <button class="save-button" type="submit" :disabled="isSaving">
        {{ isSaving ? 'Enregistrement...' : 'Enregistrer' }}
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
const displayName = defineModel<string>('displayName', { required: true });
const bio = defineModel<string>('bio', { required: true });

defineProps<{
  avatarUrl: string | null;
  avatarPreviewUrl: string;
  avatarInitial: string;
  avatarFailed: boolean;
  removeAvatar: boolean;
  hasSelectedAvatar: boolean;
  isSaving: boolean;
  error: string;
  success: string;
}>();

const emit = defineEmits<{
  submit: [];
  cancel: [];
  'avatar-selected': [file: File | null];
  'remove-avatar': [];
}>();

function handleAvatarSelection(event: Event): void {
  const input = event.target as HTMLInputElement;
  emit('avatar-selected', input.files?.[0] ?? null);
}
</script>

<style scoped>
.edit-profile-form {
  display: flex;
  flex-direction: column;
  gap: 11px;
  margin-top: 24px;
  padding: 22px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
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
  border-radius: var(--radius-sm);
  background: #151519;
  color: var(--color-text);
  font-size: 14px;
}

.edit-profile-form textarea {
  resize: vertical;
  font: inherit;
  line-height: 1.5;
}

.edit-profile-form input:focus,
.edit-profile-form textarea:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(196, 61, 79, 0.14);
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
  border: 1px solid var(--color-border);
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

.field-hint {
  color: var(--color-text-secondary);
  font-size: 12px;
  line-height: 1.4;
}

.form-message {
  font-size: 13px;
}

.error-message {
  color: var(--color-danger);
}

.success-message {
  color: var(--color-success);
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
  border-radius: var(--radius-full);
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

.cancel-button:hover {
  background: var(--color-surface-hover);
}

.save-button {
  background: var(--color-primary);
  color: #ffffff;
}
</style>
