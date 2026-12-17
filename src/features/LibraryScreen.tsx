import { Ionicons } from '@expo/vector-icons';
import TrackPlayer from '@rntp/player';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import AppHeader from '@/components/AppHeader';
import { RipplePressable } from '@/components/RipplePressable';
import ScreenContainer from '@/components/ScreenContainer';
import SearchBar from '@/components/SearchBar';
import TrackListItem from '@/components/TrackListItem';
import { useLibraryData } from '@/contexts/library-data-context';
import { useAudioLibrary, type LibraryTrack } from '@/hooks/use-audio-library';
import { useTheme } from '@/hooks/use-theme';
import { getPlaybackErrorMessage } from '@/utils/music';

type TrackSortMode = 'arrival' | 'alphabetical' | 'modified';

const SORT_MODES: TrackSortMode[] = ['arrival', 'alphabetical', 'modified'];
const SORT_LABELS: Record<TrackSortMode, string> = {
  arrival: 'Ordre d’arrivée',
  alphabetical: 'Ordre alphabétique',
  modified: 'Modification récente',
};

export default function LibraryScreen() {
  const theme = useTheme();
  const library = useAudioLibrary();
  const libraryData = useLibraryData();
  const [searchVisible, setSearchVisible] = useState(false);
  const [search, setSearch] = useState('');
  const [trackForPlaylist, setTrackForPlaylist] = useState<LibraryTrack | null>(null);
  const [sortMode, setSortMode] = useState<TrackSortMode>('arrival');

  const sortedTracks = useMemo(() => {
    const sorted = [...library.tracks];
    if (sortMode === 'alphabetical') {
      sorted.sort((first, second) =>
        first.title.localeCompare(second.title, 'fr', {
          numeric: true,
          sensitivity: 'base',
        })
      );
    } else if (sortMode === 'modified') {
      sorted.sort((first, second) => {
        if (first.modificationTime === null) {
          return second.modificationTime === null ? 0 : 1;
        }
        if (second.modificationTime === null) return -1;
        return second.modificationTime - first.modificationTime;
      });
    }
    return sorted;
  }, [library.tracks, sortMode]);
  const filteredTracks = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();
    return sortedTracks.filter((track) => {
      const matchesSearch =
        !normalizedSearch ||
        `${track.title} ${track.artist} ${track.albumTitle}`
          .toLocaleLowerCase()
          .includes(normalizedSearch);
      return matchesSearch;
    });
  }, [sortedTracks, search]);

  const cycleSortMode = () => {
    const nextIndex = (SORT_MODES.indexOf(sortMode) + 1) % SORT_MODES.length;
    setSortMode(SORT_MODES[nextIndex]);
  };

  const playTracks = (startIndex: number) => {
    try {
      TrackPlayer.setMediaItems(filteredTracks, startIndex);
      TrackPlayer.play();
      router.push('../now-playing');
    } catch (error) {
      Alert.alert('Lecture impossible', getPlaybackErrorMessage(error));
    }
  };

  const showTrackOptions = (track: LibraryTrack) => {
    const favorite = libraryData.isFavorite(track.mediaId);
    Alert.alert(track.title, undefined, [
      {
        text: favorite ? 'Retirer des favoris' : 'Ajouter aux favoris',
        onPress: () => {
          try {
            libraryData.toggleFavorite(track);
          } catch (error) {
            Alert.alert('Favoris indisponibles', getPlaybackErrorMessage(error));
          }
        },
      },
      {
        text: 'Ajouter à une playlist',
        onPress: () => setTrackForPlaylist(track),
      },
      { text: 'Annuler', style: 'cancel' },
    ]);
  };

  const addTrackToPlaylist = (playlistId: string) => {
    if (!trackForPlaylist) return;
    try {
      libraryData.addTrackToPlaylist(playlistId, trackForPlaylist);
      setTrackForPlaylist(null);
    } catch (error) {
      Alert.alert('Ajout impossible', getPlaybackErrorMessage(error));
    }
  };

  const listHeader = (
    <View>
      {libraryData.storageError ? (
        <Text style={[styles.storageError, { color: theme.danger }]}>
          Stockage local indisponible : {libraryData.storageError}
        </Text>
      ) : null}
      {library.error && library.tracks.length > 0 ? (
        <Text style={[styles.storageError, { color: theme.danger }]}>
          Métadonnées indisponibles : {library.error}
        </Text>
      ) : null}
      <AppHeader
        title="Bibliothèque"
        searchVisible={searchVisible}
        onSearchPress={() => setSearchVisible((visible) => !visible)}
        onRefreshPress={() => void library.refresh()}
        onSettingsPress={() =>
          Alert.alert('Paramètres', 'Les paramètres seront disponibles prochainement.')
        }
      />

      {searchVisible ? (
        <SearchBar
          placeholder="Rechercher un morceau..."
          value={search}
          onChangeText={setSearch}
          onClose={() => {
            setSearchVisible(false);
            setSearch('');
          }}
        />
      ) : null}

      <View style={[styles.hero, { backgroundColor: theme.border }]}>
        <View style={styles.heroCopy}>
          <Text style={[styles.eyebrow, { color: theme.primary }]}>VOTRE MUSIQUE</Text>
          <Text style={[styles.heroTitle, { color: theme.text }]}>
            Toute votre collection,{'\n'}au même endroit.
          </Text>
          <Text style={[styles.heroDescription, { color: theme.textSecondary }]}>
            {library.tracks.length} morceau{library.tracks.length === 1 ? '' : 'x'} sur cet appareil
          </Text>
        </View>
        <View style={[styles.heroIcon, { backgroundColor: theme.primary }]}>
          <Ionicons name="musical-notes" size={30} color={theme.white} />
        </View>
      </View>

      <View style={styles.sectionHeading}>
        <View style={{flexDirection: 'row', alignItems: 'center', gap: 8}}>
          {filteredTracks.length > 0 ? (
            <RipplePressable
              accessibilityRole="button"
              accessibilityLabel="Lire un morceau au hasard"
              onPress={() => playTracks(Math.floor(Math.random() * filteredTracks.length))}
              style={[styles.shuffleButton, { backgroundColor: theme.primary }]}
            >
              <Ionicons name="shuffle" size={20} color={theme.white} />
              <Text style={[styles.shuffleLabel, { color: theme.white }]}>Aléatoire</Text>
            </RipplePressable>
          ) : null}
          <View style={styles.headingCopy}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Morceaux</Text>
            <Text style={[styles.sortMode, { color: theme.textSecondary }]}>
              {SORT_LABELS[sortMode]}
            </Text>
          </View>
        </View>
        {filteredTracks.length > 0 ? (
          <RipplePressable
            accessibilityRole="button"
            accessibilityLabel={`Trier les morceaux : ${SORT_LABELS[sortMode]}`}
            accessibilityHint={`Appuyez pour passer au tri suivant : ${SORT_LABELS[SORT_MODES[(SORT_MODES.indexOf(sortMode) + 1) % SORT_MODES.length]]}.`}
            accessibilityState={{ selected: sortMode !== 'arrival' }}
            onPress={cycleSortMode}
            style={{paddingVertical: 8, paddingHorizontal: 8}}
          >
            <Ionicons name="swap-vertical" size={20} color={theme.text} />
          </RipplePressable>
        ) : null}
      </View>
    </View>
  );

  return (
    <ScreenContainer>
      <FlatList
        data={filteredTracks}
        keyExtractor={(track) => track.mediaId}
        renderItem={({ item, index }) => (
          <TrackListItem
            track={item}
            onPress={() => playTracks(index)}
            onMorePress={() => showTrackOptions(item)}
          />
        )}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={
          <EmptyLibrary
            loading={library.status === 'loading'}
            permissionRequired={library.status === 'permission'}
            unsupported={library.status === 'unsupported'}
            error={library.error}
            hasTracks={library.tracks.length > 0}
            onRetry={library.retry}
            textColor={theme.text}
            secondaryColor={theme.textSecondary}
            accentColor={theme.primary}
          />
        }
        refreshControl={
          <RefreshControl
            refreshing={library.refreshing}
            onRefresh={() => void library.refresh()}
            tintColor={theme.primary}
            colors={[theme.primary]}
          />
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
      <Modal
        animationType="fade"
        transparent
        visible={trackForPlaylist !== null}
        onRequestClose={() => setTrackForPlaylist(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.playlistModal, { backgroundColor: theme.backgroundElement }]}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleWrap}>
                <Text style={[styles.modalTitle, { color: theme.text }]}>
                  Ajouter à une playlist
                </Text>
                <Text numberOfLines={1} style={[styles.modalSubtitle, { color: theme.textSecondary }]}>
                  {trackForPlaylist?.title}
                </Text>
              </View>
              <RipplePressable
                accessibilityRole="button"
                accessibilityLabel="Fermer"
                onPress={() => setTrackForPlaylist(null)}
                style={styles.modalClose}
              >
                <Ionicons name="close" size={22} color={theme.text} />
              </RipplePressable>
            </View>
            {libraryData.data.playlists.length === 0 ? (
              <View style={styles.noPlaylists}>
                <Text style={[styles.emptyDescription, { color: theme.textSecondary }]}>
                  Créez d’abord une playlist pour y ajouter ce morceau.
                </Text>
                <RipplePressable
                  accessibilityRole="button"
                  onPress={() => {
                    setTrackForPlaylist(null);
                    router.push('/playlist');
                  }}
                  style={[styles.createPlaylistButton, { backgroundColor: theme.primary }]}
                >
                  <Text style={[styles.createPlaylistLabel, { color: theme.white }]}>
                    Ouvrir les playlists
                  </Text>
                </RipplePressable>
              </View>
            ) : (
              libraryData.data.playlists.map((playlist) => (
                <RipplePressable
                  key={playlist.id}
                  accessibilityRole="button"
                  onPress={() => addTrackToPlaylist(playlist.id)}
                  style={[styles.playlistOption, { borderBottomColor: theme.border }]}
                >
                  <Ionicons name="albums-outline" size={20} color={theme.primary} />
                  <Text style={[styles.playlistOptionLabel, { color: theme.text }]}>
                    {playlist.name}
                  </Text>
                  <Text style={[styles.playlistCount, { color: theme.textSecondary }]}>
                    {playlist.tracks.length}
                  </Text>
                </RipplePressable>
              ))
            )}
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

type EmptyLibraryProps = {
  loading: boolean;
  permissionRequired: boolean;
  unsupported: boolean;
  error: string | null;
  hasTracks: boolean;
  onRetry: () => void;
  textColor: string;
  secondaryColor: string;
  accentColor: string;
};

function EmptyLibrary({
  loading,
  permissionRequired,
  unsupported,
  error,
  hasTracks,
  onRetry,
  textColor,
  secondaryColor,
  accentColor,
}: EmptyLibraryProps) {
  if (loading) {
    return <ActivityIndicator color={accentColor} style={styles.emptyState} />;
  }

  if (hasTracks && !error) {
    return (
      <View style={styles.noMatches}>
        <Text style={[styles.emptyTitle, { color: textColor }]}>Aucun résultat</Text>
        <Text style={[styles.emptyDescription, { color: secondaryColor }]}>
          Essayez une autre recherche ou un autre filtre.
        </Text>
      </View>
    );
  }

  const title = unsupported
    ? 'Bibliothèque indisponible sur le Web'
    : permissionRequired
      ? 'Autorisation nécessaire'
      : error
        ? 'Impossible de charger les morceaux'
        : 'Aucun morceau trouvé';
  const description = unsupported
    ? 'La lecture depuis les dossiers Download et Music est disponible uniquement sur Android.'
    : permissionRequired
      ? 'Autorisez l’accès aux fichiers audio pour afficher votre musique.'
      : error ?? 'Les fichiers audio disponibles sur cet appareil apparaîtront ici.';

  return (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <Ionicons
          name={permissionRequired ? 'lock-closed-outline' : 'musical-note-outline'}
          size={26}
          color={accentColor}
        />
      </View>
      <Text style={[styles.emptyTitle, { color: textColor }]}>{title}</Text>
      <Text style={[styles.emptyDescription, { color: secondaryColor }]}>
        {description}
      </Text>
      {!unsupported && !hasTracks ? (
        <RipplePressable
          accessibilityRole="button"
          onPress={onRetry}
          style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}
        >
          <Text style={[styles.retryLabel, { color: accentColor }]}>
            {permissionRequired ? 'Autoriser l’accès' : 'Réessayer'}
          </Text>
        </RipplePressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  listContent: {
    flexGrow: 1,
    paddingBottom: 12,
  },
  storageError: {
    paddingVertical: 8,
    fontSize: 12,
  },
  hero: {
    minHeight: 164,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    overflow: 'hidden',
    borderRadius: 24,
    padding: 20,
  },
  heroCopy: {
    flex: 1,
    paddingRight: 8,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  heroTitle: {
    marginTop: 8,
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 25,
  },
  heroDescription: {
    marginTop: 8,
    fontSize: 12,
  },
  heroIcon: {
    width: 58,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    transform: [{ rotate: '8deg' }],
  },
  sectionHeading: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  headingCopy: {
    gap: 3,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '800',
  },
  sortMode: {
    fontSize: 10,
  },
  sectionCount: {
    fontSize: 11,
  },
  shuffleButton: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 13,
    borderRadius: 20,
  },
  shuffleLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 36,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderRadius: 20,
    backgroundColor: 'rgba(255,169,49,0.12)',
  },
  emptyTitle: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
  },
  emptyDescription: {
    marginTop: 8,
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 19,
  },
  retryButton: {
    marginTop: 14,
    padding: 10,
  },
  retryLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  noMatches: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 36,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: 22,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  playlistModal: {
    maxHeight: '80%',
    borderRadius: 22,
    padding: 18,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 10,
  },
  modalTitleWrap: {
    flex: 1,
    minWidth: 0,
    paddingRight: 8,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  modalSubtitle: {
    marginTop: 4,
    fontSize: 12,
  },
  modalClose: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noPlaylists: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  createPlaylistButton: {
    marginTop: 14,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 20,
  },
  createPlaylistLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  playlistOption: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  playlistOptionLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
  playlistCount: {
    fontSize: 12,
  },
  pressed: {
    opacity: 0.7,
  },
});
