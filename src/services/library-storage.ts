import { createMMKV } from 'react-native-mmkv';
import type { MediaItem, MediaUrl, RepeatMode } from '@rntp/player';

export type SavedTrack = {
  mediaId: string;
  url: string;
  title: string;
  artist?: string;
  albumTitle?: string;
  duration?: number;
  mimeType?: string;
  artworkUrl?: string;
};

export type UserPlaylist = {
  id: string;
  name: string;
  tracks: SavedTrack[];
};

export type LibraryData = {
  favorites: SavedTrack[];
  playlists: UserPlaylist[];
};

export type SavedPlaybackSession = {
  queue: SavedTrack[];
  activeIndex: number | null;
  position: number;
  wasPlaying: boolean;
  repeatMode: RepeatMode;
  shuffle: boolean;
};

export type CachedAudioMetadata = {
  mediaId: string;
  uri: string;
  modificationTime: number | null;
  title?: string;
  artist?: string;
  albumTitle?: string;
  artworkUrl?: string;
  metadataError?: string;
  artworkError?: string;
};

const storage = createMMKV({ id: 'ygg-beat-storage' });
const LIBRARY_DATA_KEY = 'library-data-v1';
const PLAYBACK_SESSION_KEY = 'playback-session-v1';
const AUDIO_METADATA_CACHE_KEY = 'audio-metadata-cache-v1';
const EMPTY_LIBRARY_DATA: LibraryData = { favorites: [], playlists: [] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isSavedTrack(value: unknown): value is SavedTrack {
  return (
    isRecord(value) &&
    typeof value.mediaId === 'string' &&
    typeof value.url === 'string' &&
    typeof value.title === 'string' &&
    (value.artist === undefined || typeof value.artist === 'string') &&
    (value.albumTitle === undefined || typeof value.albumTitle === 'string') &&
    (value.duration === undefined || typeof value.duration === 'number') &&
    (value.mimeType === undefined || typeof value.mimeType === 'string') &&
    (value.artworkUrl === undefined || typeof value.artworkUrl === 'string')
  );
}

function isUserPlaylist(value: unknown): value is UserPlaylist {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    Array.isArray(value.tracks) &&
    value.tracks.every(isSavedTrack)
  );
}

function isRepeatMode(value: unknown): value is RepeatMode {
  return value === 'off' || value === 'one' || value === 'all';
}

function isSavedPlaybackSession(value: unknown): value is SavedPlaybackSession {
  const activeIndex = isRecord(value) ? value.activeIndex : undefined;
  if (
    !isRecord(value) ||
    !Array.isArray(value.queue) ||
    !value.queue.every(isSavedTrack) ||
    typeof value.position !== 'number' ||
    !Number.isFinite(value.position) ||
    value.position < 0 ||
    typeof value.wasPlaying !== 'boolean' ||
    !isRepeatMode(value.repeatMode) ||
    typeof value.shuffle !== 'boolean'
  ) {
    return false;
  }

  return (
    activeIndex === null ||
    (typeof activeIndex === 'number' &&
      Number.isInteger(activeIndex) &&
      activeIndex >= 0 &&
      activeIndex < value.queue.length)
  );
}

export function readLibraryData(): LibraryData {
  const raw = storage.getString(LIBRARY_DATA_KEY);
  if (raw === undefined) return EMPTY_LIBRARY_DATA;

  const data: unknown = JSON.parse(raw);
  if (
    !isRecord(data) ||
    !Array.isArray(data.favorites) ||
    !data.favorites.every(isSavedTrack) ||
    !Array.isArray(data.playlists) ||
    !data.playlists.every(isUserPlaylist)
  ) {
    throw new Error('Les données locales des favoris et playlists sont invalides.');
  }
  return { favorites: data.favorites, playlists: data.playlists };
}

export function writeLibraryData(data: LibraryData) {
  storage.set(LIBRARY_DATA_KEY, JSON.stringify(data));
}

export function readAudioMetadataCache(): CachedAudioMetadata[] {
  const raw = storage.getString(AUDIO_METADATA_CACHE_KEY);
  if (raw === undefined) return [];

  const value: unknown = JSON.parse(raw);
  if (
    !Array.isArray(value) ||
    !value.every(
      (item) =>
        isRecord(item) &&
        typeof item.mediaId === 'string' &&
        typeof item.uri === 'string' &&
        (item.modificationTime === null ||
          typeof item.modificationTime === 'number') &&
        (item.title === undefined || typeof item.title === 'string') &&
        (item.artist === undefined || typeof item.artist === 'string') &&
        (item.albumTitle === undefined || typeof item.albumTitle === 'string') &&
        (item.artworkUrl === undefined || typeof item.artworkUrl === 'string') &&
        (item.metadataError === undefined ||
          typeof item.metadataError === 'string') &&
        (item.artworkError === undefined || typeof item.artworkError === 'string')
    )
  ) {
    throw new Error('Le cache local des métadonnées audio est invalide.');
  }
  return value;
}

export function writeAudioMetadataCache(metadata: CachedAudioMetadata[]) {
  storage.set(AUDIO_METADATA_CACHE_KEY, JSON.stringify(metadata));
}

function getMediaUrl(url: MediaUrl | undefined) {
  if (typeof url === 'string') return url;
  if (typeof url === 'object' && typeof url.uri === 'string') return url.uri;
  return null;
}

export function toSavedTrack(item: MediaItem): SavedTrack | null {
  const url = getMediaUrl(item.url);
  if (!url) return null;

  const artworkUrl = getMediaUrl(item.artworkUrl) ?? undefined;

  return {
    mediaId: item.mediaId ?? url,
    url,
    title: item.title?.trim() || 'Piste inconnue',
    artist: item.artist,
    albumTitle: item.albumTitle,
    duration: item.duration,
    mimeType: item.mimeType,
    artworkUrl,
  };
}

export function readPlaybackSession(): SavedPlaybackSession | null {
  const raw = storage.getString(PLAYBACK_SESSION_KEY);
  if (raw === undefined) return null;

  const value: unknown = JSON.parse(raw);
  if (!isSavedPlaybackSession(value)) {
    throw new Error('La session de lecture enregistrée est invalide.');
  }

  return value;
}

export function writePlaybackSession(session: SavedPlaybackSession | null) {
  if (session === null) {
    storage.remove(PLAYBACK_SESSION_KEY);
    return;
  }
  storage.set(PLAYBACK_SESSION_KEY, JSON.stringify(session));
}
