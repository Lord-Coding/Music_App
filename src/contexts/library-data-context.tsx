import type { MediaItem } from '@rntp/player';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import TrackPlayer, { Event } from '@rntp/player';

import {
  type LibraryData,
  readLibraryData,
  toSavedTrack,
  writeLibraryData,
} from '@/services/library-storage';

type LibraryDataContextValue = {
  data: LibraryData;
  storageError: string | null;
  isFavorite: (mediaId: string) => boolean;
  toggleFavorite: (track: MediaItem) => void;
  createPlaylist: (name: string) => string;
  renamePlaylist: (id: string, name: string) => void;
  deletePlaylist: (id: string) => void;
  addTrackToPlaylist: (playlistId: string, track: MediaItem) => void;
  removeTrackFromPlaylist: (playlistId: string, mediaId: string) => void;
};

const LibraryDataContext = createContext<LibraryDataContextValue | null>(null);

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Le stockage local est indisponible.';
}

type LibraryDataState = {
  data: LibraryData;
  storageError: string | null;
};

function initializeLibraryData(): LibraryDataState {
  try {
    return { data: readLibraryData(), storageError: null };
  } catch (error) {
    return { data: { favorites: [], playlists: [] }, storageError: errorMessage(error) };
  }
}

function makeId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export function LibraryDataProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LibraryDataState>(initializeLibraryData);

  const updateData = useCallback((update: (current: LibraryData) => LibraryData) => {
    if (state.storageError) {
      throw new Error(state.storageError);
    }

    const next = update(state.data);
    try {
      writeLibraryData(next);
      setState({ data: next, storageError: null });
    } catch (error) {
      setState({ data: state.data, storageError: errorMessage(error) });
      throw error;
    }
  }, [state]);

  useEffect(() => {
    const subscription = TrackPlayer.addEventListener(
      Event.MediaMetadataChanged,
      (metadata) => {
        const activeTrack = TrackPlayer.getActiveMediaItem();
        if (!activeTrack?.mediaId) return;

        const hasSavedTrack =
          state.data.favorites.some((track) => track.mediaId === activeTrack.mediaId) ||
          state.data.playlists.some((playlist) =>
            playlist.tracks.some((track) => track.mediaId === activeTrack.mediaId)
          );
        if (!hasSavedTrack) return;

        const metadataUpdate = {
          ...(metadata.title?.trim() ? { title: metadata.title.trim() } : {}),
          ...(metadata.artist?.trim() ? { artist: metadata.artist.trim() } : {}),
          ...(metadata.albumTitle?.trim()
            ? { albumTitle: metadata.albumTitle.trim() }
            : {}),
          ...(metadata.artworkUrl ? { artworkUrl: metadata.artworkUrl } : {}),
        };
        if (Object.keys(metadataUpdate).length === 0) return;

        try {
          updateData((current) => ({
            ...current,
            favorites: current.favorites.map((track) =>
              track.mediaId === activeTrack.mediaId
                ? { ...track, ...metadataUpdate }
                : track
            ),
            playlists: current.playlists.map((playlist) => ({
              ...playlist,
              tracks: playlist.tracks.map((track) =>
                track.mediaId === activeTrack.mediaId
                  ? { ...track, ...metadataUpdate }
                  : track
              ),
            })),
          }));
        } catch (error) {
          console.error('Impossible de mettre à jour les métadonnées enregistrées.', error);
        }
      }
    );

    return () => subscription.remove();
  }, [state.data, updateData]);

  const isFavorite = useCallback(
    (mediaId: string) => state.data.favorites.some((track) => track.mediaId === mediaId),
    [state.data.favorites]
  );

  const toggleFavorite = useCallback((item: MediaItem) => {
    const track = toSavedTrack(item);
    if (!track) throw new Error('Ce morceau ne possède pas une adresse locale valide.');

    updateData((current) => {
      const exists = current.favorites.some((favorite) => favorite.mediaId === track.mediaId);
      return {
        ...current,
        favorites: exists
          ? current.favorites.filter((favorite) => favorite.mediaId !== track.mediaId)
          : [...current.favorites, track],
      };
    });
  }, [updateData]);

  const createPlaylist = useCallback((name: string) => {
    const trimmedName = name.trim();
    if (!trimmedName) throw new Error('Le nom de la playlist ne peut pas être vide.');
    const id = makeId();
    updateData((current) => ({
      ...current,
      playlists: [...current.playlists, { id, name: trimmedName, tracks: [] }],
    }));
    return id;
  }, [updateData]);

  const renamePlaylist = useCallback((id: string, name: string) => {
    const trimmedName = name.trim();
    if (!trimmedName) throw new Error('Le nom de la playlist ne peut pas être vide.');
    updateData((current) => ({
      ...current,
      playlists: current.playlists.map((playlist) =>
        playlist.id === id ? { ...playlist, name: trimmedName } : playlist
      ),
    }));
  }, [updateData]);

  const deletePlaylist = useCallback((id: string) => {
    updateData((current) => ({
      ...current,
      playlists: current.playlists.filter((playlist) => playlist.id !== id),
    }));
  }, [updateData]);

  const addTrackToPlaylist = useCallback((playlistId: string, item: MediaItem) => {
    const track = toSavedTrack(item);
    if (!track) throw new Error('Ce morceau ne possède pas une adresse locale valide.');
    updateData((current) => ({
      ...current,
      playlists: current.playlists.map((playlist) =>
        playlist.id !== playlistId ||
        playlist.tracks.some((savedTrack) => savedTrack.mediaId === track.mediaId)
          ? playlist
          : { ...playlist, tracks: [...playlist.tracks, track] }
      ),
    }));
  }, [updateData]);

  const removeTrackFromPlaylist = useCallback((playlistId: string, mediaId: string) => {
    updateData((current) => ({
      ...current,
      playlists: current.playlists.map((playlist) =>
        playlist.id === playlistId
          ? {
              ...playlist,
              tracks: playlist.tracks.filter((track) => track.mediaId !== mediaId),
            }
          : playlist
      ),
    }));
  }, [updateData]);

  const value = useMemo<LibraryDataContextValue>(
    () => ({
      data: state.data,
      storageError: state.storageError,
      isFavorite,
      toggleFavorite,
      createPlaylist,
      renamePlaylist,
      deletePlaylist,
      addTrackToPlaylist,
      removeTrackFromPlaylist,
    }),
    [
      state,
      isFavorite,
      toggleFavorite,
      createPlaylist,
      renamePlaylist,
      deletePlaylist,
      addTrackToPlaylist,
      removeTrackFromPlaylist,
    ]
  );

  return <LibraryDataContext.Provider value={value}>{children}</LibraryDataContext.Provider>;
}

export function useLibraryData() {
  const context = useContext(LibraryDataContext);
  if (!context) {
    throw new Error('useLibraryData doit être utilisé dans LibraryDataProvider.');
  }
  return context;
}
