import {
  Album,
  AssetField,
  MediaType,
  Query,
  getPermissionsAsync,
  requestPermissionsAsync,
} from 'expo-media-library';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import TrackPlayer, { Event, type MediaItem } from '@rntp/player';

const PAGE_SIZE = 40;
const ALLOWED_FOLDERS = new Set(['download', 'music']);
const SUPPORTED_AUDIO_FILE = /\.(mp3|mp4|flac)$/i;

export type LibraryTrack = MediaItem & {
  mediaId: string;
  url: string;
  title: string;
  artist: string;
  albumTitle: string;
  duration: number;
};

type LibraryStatus = 'loading' | 'ready' | 'permission' | 'unsupported';
type FolderCursor = {
  album: Album;
  offset: number;
};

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

export function useAudioLibrary() {
  const [tracks, setTracks] = useState<LibraryTrack[]>([]);
  const [status, setStatus] = useState<LibraryStatus>(
    Platform.OS === 'android' ? 'loading' : 'unsupported'
  );
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const folders = useRef<FolderCursor[]>([]);
  const folderIndex = useRef(0);
  const requestInProgress = useRef(false);

  const loadPage = useCallback(async (reset = false) => {
    if (Platform.OS !== 'android' || requestInProgress.current) return;

    requestInProgress.current = true;
    if (reset) {
      setRefreshing(true);
    } else {
      setLoadingMore(true);
    }

    try {
      let audioPermission = await getPermissionsAsync(false, ['audio']);
      if (!audioPermission.granted) {
        audioPermission = await requestPermissionsAsync(false, ['audio']);
      }

      if (!audioPermission.granted) {
        setTracks([]);
        setStatus('permission');
        setHasMore(false);
        folders.current = [];
        folderIndex.current = 0;
        return;
      }

      if (reset) {
        const videoPermission = await getPermissionsAsync(false, ['video']);
        if (!videoPermission.granted && videoPermission.canAskAgain) {
          await requestPermissionsAsync(false, ['video']);
        }
      }

      if (reset) {
        const albums = await Album.getAll();
        const albumNames = await Promise.all(albums.map((album) => album.getTitle()));
        folders.current = albums.reduce<FolderCursor[]>((matches, album, index) => {
          if (ALLOWED_FOLDERS.has(albumNames[index].trim().toLocaleLowerCase())) {
            matches.push({ album, offset: 0 });
          }
          return matches;
        }, []);
        folderIndex.current = 0;
      }

      setError(null);
      setStatus('loading');

      const page: LibraryTrack[] = [];
      while (page.length < PAGE_SIZE && folderIndex.current < folders.current.length) {
        const currentFolder = folders.current[folderIndex.current];
        const assets = await new Query()
          .album(currentFolder.album)
          .eq(AssetField.MEDIA_TYPE, MediaType.AUDIO)
          .limit(PAGE_SIZE)
          .offset(currentFolder.offset)
          .exe();
        const pageOffset = currentFolder.offset;

        const infos = await Promise.all(assets.map((asset) => asset.getInfo()));
        let processedCount = 0;
        for (const info of infos) {
          processedCount += 1;
          if (
            info.mediaType !== MediaType.AUDIO ||
            !SUPPORTED_AUDIO_FILE.test(info.filename)
          ) {
            continue;
          }
          page.push({
            mediaId: info.id,
            url: info.uri,
            title: getTitle(info.filename),
            artist: 'Artiste inconnu',
            albumTitle: 'Album inconnu',
            duration: info.duration ?? 0,
            mimeType: getMimeType(info.filename),
          });
          if (page.length === PAGE_SIZE) break;
        }

        currentFolder.offset = pageOffset + processedCount;
        if (processedCount === assets.length && assets.length < PAGE_SIZE) {
          folderIndex.current += 1;
        }
      }

      setTracks((current) => (reset ? page : [...current, ...page]));
      setHasMore(folderIndex.current < folders.current.length);
      setStatus('ready');
    } catch (loadError) {
      setError(getErrorMessage(loadError));
      setStatus('ready');
    } finally {
      requestInProgress.current = false;
      setLoadingMore(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) void loadPage(true);
    });

    return () => {
      active = false;
    };
  }, [loadPage]);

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
    loadingMore,
    refreshing,
    hasMore,
    error,
    refresh: () => loadPage(true),
    loadMore: () => {
      if (hasMore && !requestInProgress.current) void loadPage();
    },
    retry: () => loadPage(true),
  };
}
