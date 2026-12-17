import {
  AssetField,
  MediaType,
  Query,
  getPermissionsAsync,
  requestPermissionsAsync,
} from 'expo-media-library';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import TrackPlayer, { Event, type MediaItem } from '@rntp/player';
import { extractAudioMetadata } from '../../modules/audio-metadata/src/YggAudioMetadataModule';
import {
  readAudioMetadataCache,
  writeAudioMetadataCache,
  type CachedAudioMetadata,
} from '@/services/library-storage';

const SUPPORTED_AUDIO_FILE = /\.(mp3|mp4|flac|m4a)$/i;

export type LibraryTrack = MediaItem & {
  mediaId: string;
  url: string;
  title: string;
  artist: string;
  albumTitle: string;
  duration: number;
  modificationTime: number | null;
};

type LibraryStatus = 'loading' | 'ready' | 'permission' | 'unsupported';

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : 'Une erreur inconnue est survenue pendant le chargement des fichiers audio.';
}

function getTitle(filename: string) {
  const title = filename.replace(/\.[^.]+$/, '').trim();
  return title || 'Piste sans titre';
}

function getMimeType(filename: string) {
  const extension = filename.split('.').pop()?.toLocaleLowerCase();
  switch (extension) {
    case 'mp3':
      return 'audio/mpeg';
    case 'mp4':
      return 'audio/mp4';
    case 'flac':
      return 'audio/flac';
    default:
      return undefined;
  }
}

export function useAudioLibrary(enabled = true) {
  const [tracks, setTracks] = useState<LibraryTrack[]>([]);
  const [status, setStatus] = useState<LibraryStatus>(
    Platform.OS === 'android' ? 'loading' : 'unsupported'
  );
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestInProgress = useRef(false);
  const libraryLoaded = useRef(false);

  const loadLibrary = useCallback(async (refresh = false) => {
    if (Platform.OS !== 'android' || requestInProgress.current) return;

    requestInProgress.current = true;
    if (refresh) libraryLoaded.current = false;
    if (refresh) {
      setRefreshing(true);
    }

    try {
      let audioPermission = await getPermissionsAsync(false, ['audio']);
      if (!audioPermission.granted) {
        audioPermission = await requestPermissionsAsync(false, ['audio']);
      }

      if (!audioPermission.granted) {
        setTracks([]);
        setStatus('permission');
        libraryLoaded.current = false;
        return;
      }

      setError(null);
      setStatus('loading');

      const assets = await new Query()
        .eq(AssetField.MEDIA_TYPE, MediaType.AUDIO)
        .exe();
      const infos = await Promise.all(assets.map((asset) => asset.getInfo()));
      const audioInfos = infos.filter((info) => info.mediaType === MediaType.AUDIO);
      const supportedAudioInfos = audioInfos.filter((info) =>
        SUPPORTED_AUDIO_FILE.test(info.filename)
      );
      let metadataCache: CachedAudioMetadata[] = [];
      try {
        metadataCache = readAudioMetadataCache();
      } catch (cacheError) {
        console.error('Impossible de lire le cache des pochettes audio.', cacheError);
      }
      const cachedMetadataById = new Map(
        metadataCache.map((item) => [item.mediaId, item])
      );
      const metadataByUri = new Map<string, CachedAudioMetadata>();
      const uncachedInfos = supportedAudioInfos.filter((info) => {
        const cached = cachedMetadataById.get(info.id);
        if (
          !cached ||
          cached.uri !== info.uri ||
          cached.modificationTime !== info.modificationTime
        ) {
          return true;
        }
        metadataByUri.set(info.uri, cached);
        return false;
      });
      const unsupportedExtensions = new Map<string, number>();
      for (const info of audioInfos) {
        if (SUPPORTED_AUDIO_FILE.test(info.filename)) continue;
        const extension = info.filename.match(/\.([^.]+)$/)?.[1]?.toLowerCase();
        const key = extension ? `.${extension}` : '(sans extension)';
        unsupportedExtensions.set(key, (unsupportedExtensions.get(key) ?? 0) + 1);
      }
      const extensionSummary = [...unsupportedExtensions.entries()]
        .sort(([first], [second]) => first.localeCompare(second))
        .map(([extension, count]) => `${extension}: ${count}`)
        .join(', ');
      console.info(
        `[Bibliothèque] ${audioInfos.length} résultat(s) audio MediaStore; ` +
          `${supportedAudioInfos.length} morceau(s) retenu(s).` +
          (extensionSummary ? ` Formats ignorés : ${extensionSummary}.` : '')
      );
      const allTracks: LibraryTrack[] = supportedAudioInfos.map((info) => {
        const cached = metadataByUri.get(info.uri);
        return {
          mediaId: info.id,
          url: info.uri,
          title: cached?.title || getTitle(info.filename),
          artist: cached?.artist || 'Artiste inconnu',
          albumTitle: cached?.albumTitle || 'Album inconnu',
          duration: info.duration ?? 0,
          modificationTime: info.modificationTime,
          ...(cached?.artworkUrl ? { artworkUrl: cached.artworkUrl } : {}),
          mimeType: getMimeType(info.filename),
        };
      });
      setTracks(allTracks);
      setStatus('ready');
      libraryLoaded.current = true;

      const metadata = uncachedInfos.length
        ? await extractAudioMetadata(uncachedInfos.map((info) => info.uri))
        : [];
      const extractedMetadataByUri = new Map(
        metadata.map((item) => [item.uri, item])
      );
      for (const info of uncachedInfos) {
        const extracted = extractedMetadataByUri.get(info.uri);
        metadataByUri.set(info.uri, {
          mediaId: info.id,
          uri: info.uri,
          modificationTime: info.modificationTime,
          ...(extracted?.title ? { title: extracted.title } : {}),
          ...(extracted?.artist ? { artist: extracted.artist } : {}),
          ...(extracted?.albumTitle ? { albumTitle: extracted.albumTitle } : {}),
          ...(extracted?.artworkUrl ? { artworkUrl: extracted.artworkUrl } : {}),
          ...(extracted?.metadataError
            ? { metadataError: extracted.metadataError }
            : {}),
          ...(extracted?.artworkError
            ? { artworkError: extracted.artworkError }
            : {}),
        });
      }
      try {
        writeAudioMetadataCache(
          supportedAudioInfos.flatMap((info) => {
            const cached = metadataByUri.get(info.uri);
            return cached ? [cached] : [];
          })
        );
      } catch (cacheError) {
        console.error('Impossible d’enregistrer le cache des pochettes audio.', cacheError);
      }
      const metadataFailures = metadata.filter(
        (item) => item.metadataError || item.artworkError
      );
      if (metadataFailures.length > 0) {
        console.warn(
          `Impossible de lire les métadonnées de ${metadataFailures.length} morceau(s).`,
          metadataFailures[0].metadataError ?? metadataFailures[0].artworkError
        );
      }

      setTracks((current) => current.map((track) => {
        const trackMetadata = metadataByUri.get(track.url);
        if (!trackMetadata) return track;
        return {
          ...track,
          title: trackMetadata.title || track.title,
          artist: trackMetadata.artist || track.artist,
          albumTitle: trackMetadata.albumTitle || track.albumTitle,
          artworkUrl: trackMetadata.artworkUrl ?? track.artworkUrl,
        };
      }));
    } catch (loadError) {
      setError(getErrorMessage(loadError));
      setStatus('ready');
    } finally {
      requestInProgress.current = false;
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!enabled || libraryLoaded.current) return;

    let active = true;
    void Promise.resolve().then(() => {
      if (active) void loadLibrary();
    });

    return () => {
      active = false;
    };
  }, [enabled, loadLibrary]);

  useEffect(() => {
    const subscription = TrackPlayer.addEventListener(
      Event.MediaMetadataChanged,
      (metadata) => {
        const activeTrack = TrackPlayer.getActiveMediaItem();
        if (!activeTrack?.mediaId) return;

        setTracks((current) =>
          current.map((track) =>
            track.mediaId === activeTrack.mediaId
              ? {
                  ...track,
                  title: metadata.title?.trim() || track.title,
                  artist: metadata.artist?.trim() || track.artist,
                  albumTitle: metadata.albumTitle?.trim() || track.albumTitle,
                  artworkUrl: metadata.artworkUrl ?? track.artworkUrl,
                }
              : track
          )
        );
      }
    );

    return () => subscription.remove();
  }, []);

  return {
    tracks,
    status,
    refreshing,
    error,
    refresh: () => loadLibrary(true),
    retry: () => loadLibrary(true),
  };
}
