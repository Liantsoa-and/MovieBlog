import { supabase } from './supabase';

const AVATAR_BUCKET = 'avatars';
export const MAX_AVATAR_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

function validateAvatar(file: File): string {
  const extension = ALLOWED_TYPES[file.type];
  if (!extension) {
    throw new Error('Format non accepté. Choisis une image JPEG, PNG ou WebP.');
  }
  if (file.size <= 0 || file.size > MAX_AVATAR_FILE_SIZE) {
    throw new Error('La photo doit peser entre 1 octet et 5 Mo.');
  }
  return extension;
}

function getOwnedAvatarPath(uid: string, avatarUrl: string): string {
  const normalizedUid = uid.trim();
  if (!normalizedUid) throw new Error('Utilisateur invalide.');

  const { data } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl('');
  const prefix = data.publicUrl;
  if (!avatarUrl.startsWith(prefix)) {
    throw new Error('Cette URL ne correspond pas à un avatar Supabase.');
  }

  const filePath = decodeURIComponent(avatarUrl.slice(prefix.length).split('?')[0]);
  if (!filePath || filePath.includes('..') || filePath.split('/')[0] !== normalizedUid) {
    throw new Error('Tu ne peux supprimer que ton propre avatar.');
  }
  return filePath;
}

// Chaque upload utilise un chemin unique : l'avatar précédent reste disponible
// tant que Firestore n'a pas confirmé la nouvelle référence.
export async function uploadAvatar(uid: string, file: File): Promise<string> {
  const normalizedUid = uid.trim();
  if (!normalizedUid) throw new Error('Utilisateur invalide.');
  const extension = validateAvatar(file);
  const filePath = `${normalizedUid}/${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage.from(AVATAR_BUCKET).upload(filePath, file, {
    cacheControl: '31536000',
    upsert: false,
    contentType: file.type,
  });
  if (error) throw new Error(`Échec de l’envoi de la photo : ${error.message}`);

  const { data } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(filePath);
  if (!data.publicUrl) {
    // Keep the newly uploaded object available for cleanup by the caller if URL
    // generation unexpectedly fails; do not touch the current profile avatar.
    throw new Error('La photo a été envoyée, mais son URL publique est indisponible.');
  }
  return data.publicUrl;
}

export async function discardUploadedAvatar(uid: string, avatarUrl: string): Promise<void> {
  await deleteAvatar(uid, avatarUrl);
}

export async function deleteAvatar(uid: string, avatarUrl: string): Promise<void> {
  const filePath = getOwnedAvatarPath(uid, avatarUrl);
  const { error } = await supabase.storage.from(AVATAR_BUCKET).remove([filePath]);
  if (error) throw new Error(`Échec de la suppression de la photo : ${error.message}`);
}
