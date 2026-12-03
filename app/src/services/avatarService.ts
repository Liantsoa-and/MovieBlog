import { supabase } from './supabase';

const AVATAR_BUCKET = 'avatars';
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/jpg'
];

function validateAvatar(file: File): void {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Format non accepté. Utilise JPG, PNG ou WebP.');
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error('La photo ne doit pas dépasser 5 Mo.');
  }
}

// Envoie une photo et retourne son URL publique.
export async function uploadAvatar(
  uid: string,
  file: File
): Promise<string> {
  validateAvatar(file);

  const extension = file.type === 'image/jpeg'
    ? 'jpg'
    : file.type === 'image/png'
      ? 'png'
      : 'webp';

  const filePath = `${uid}/avatar.${extension}`;

  const { error } = await supabase.storage
    .from(AVATAR_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true,
      contentType: file.type,
    });

  if (error) {
    throw new Error(`Échec de l'envoi de la photo : ${error.message}`);
  }

  const { data } = supabase.storage
    .from(AVATAR_BUCKET)
    .getPublicUrl(filePath);

  return data.publicUrl;
}

// Supprime une photo à partir de son URL publique.
export async function deleteAvatar(
  avatarUrl: string
): Promise<void> {
  const publicUrl = supabase.storage
    .from(AVATAR_BUCKET)
    .getPublicUrl('')
    .data.publicUrl;

  if (!avatarUrl.startsWith(publicUrl)) {
    throw new Error('Cette URL ne correspond pas à un avatar Supabase.');
  }

  const filePath = avatarUrl.slice(publicUrl.length);

  if (!filePath) {
    throw new Error('Chemin de photo invalide.');
  }

  const { error } = await supabase.storage
    .from(AVATAR_BUCKET)
    .remove([filePath]);

  if (error) {
    throw new Error(`Échec de la suppression de la photo : ${error.message}`);
  }
}