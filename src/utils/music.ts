import type { MediaItem } from '@rntp/player';

export function formatDuration(seconds = 0) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

export function getTrackTitle(track: MediaItem | null) {
  return track?.title?.trim() || 'Piste inconnue';
}

export function getTrackArtist(track: MediaItem | null) {
  return track?.artist?.trim() || 'Artiste inconnu';
}

export function getPlaybackErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : 'La commande de lecture n’a pas pu être exécutée.';
}
