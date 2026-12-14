import { Ionicons } from '@expo/vector-icons';
import TrackPlayer from '@rntp/player';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import AppHeader from '@/components/AppHeader';
import { RipplePressable } from '@/components/RipplePressable';
import ScreenContainer from '@/components/ScreenContainer';
import TrackArtwork from '@/components/TrackArtwork';
import TrackListItem from '@/components/TrackListItem';
import { useLibraryData } from '@/contexts/library-data-context';
import { useAudioLibrary } from '@/hooks/use-audio-library';
import { useTheme } from '@/hooks/use-theme';
import { getPlaybackErrorMessage } from '@/utils/music';

export default function PlaylistScreen() {
  const theme = useTheme();
  const { data, storageError, createPlaylist, renamePlaylist, deletePlaylist, addTrackToPlaylist, removeTrackFromPlaylist } =
    useLibraryData();
  const library = useAudioLibrary();
  const [expandedPlaylistId, setExpandedPlaylistId] = useState<string | null>(null);
  const [activePlaylistId, setActivePlaylistId] = useState<string | null>(null);
  const [createVisible, setCreateVisible] = useState(false);
  const [editingPlaylistId, setEditingPlaylistId] = useState<string | null>(null);
  const [playlistName, setPlaylistName] = useState('');
  const activePlaylist = useMemo(
    () => data.playlists.find((playlist) => playlist.id === activePlaylistId) ?? null,
    [activePlaylistId, data.playlists]
  );
  const editingPlaylist = data.playlists.find((playlist) => playlist.id === editingPlaylistId);

  const savePlaylistName = () => {
    try {
      if (editingPlaylistId) {
        renamePlaylist(editingPlaylistId, playlistName);
      } else {
        createPlaylist(playlistName);
      }
      setPlaylistName('');
      setEditingPlaylistId(null);
      setCreateVisible(false);
    } catch (error) {
      Alert.alert('Playlist impossible', getPlaybackErrorMessage(error));
    }
  };

  const removePlaylist = (id: string, name: string) => {
    Alert.alert('Supprimer la playlist ?', `« ${name} » sera supprimée de cet appareil.`, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          try {
            deletePlaylist(id);
            if (expandedPlaylistId === id) setExpandedPlaylistId(null);
          } catch (error) {
            Alert.alert('Suppression impossible', getPlaybackErrorMessage(error));
          }
        },
      },
    ]);
  };

  const playPlaylist = (playlistId: string) => {
    const playlist = data.playlists.find((item) => item.id === playlistId);
    if (!playlist?.tracks.length) return;
    try {
      TrackPlayer.setMediaItems(playlist.tracks);
      TrackPlayer.play();
      router.push('/now-playing');
    } catch (error) {
      Alert.alert('Lecture impossible', getPlaybackErrorMessage(error));
    }
  };

  const addTrack = (mediaId: string) => {
    if (!activePlaylistId) return;
    const track = library.tracks.find((item) => item.mediaId === mediaId);
    if (!track) return;
    try {
      addTrackToPlaylist(activePlaylistId, track);
    } catch (error) {
      Alert.alert('Ajout impossible', getPlaybackErrorMessage(error));
    }
  };

  const closeNameModal = () => {
    setCreateVisible(false);
    setEditingPlaylistId(null);
    setPlaylistName('');
  };

  return (
    <ScreenContainer>
      <AppHeader title="Playlists" />
      {storageError ? (
        <Text style={[styles.error, { color: theme.danger }]}>
          Stockage local indisponible : {storageError}
        </Text>
      ) : null}
      <View style={styles.pageHeading}>
        <View style={styles.headingCopy}>
          <Text style={[styles.headingTitle, { color: theme.text }]}>Vos playlists</Text>
          <Text style={[styles.headingSubtitle, { color: theme.textSecondary }]}>
            Organisez vos morceaux comme vous aimez.
          </Text>
        </View>
        <RipplePressable
          accessibilityRole="button"
          accessibilityLabel="Créer une playlist"
          onPress={() => setCreateVisible(true)}
          style={[styles.addButton, { backgroundColor: theme.primary }]}
        >
          <Ionicons name="add" size={23} color={theme.white} />
        </RipplePressable>
      </View>

      <FlatList
        data={data.playlists}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const expanded = item.id === expandedPlaylistId;
          return (
            <View style={[styles.playlistCard, { backgroundColor: theme.backgroundElement }]}>
              <View style={styles.playlistHeader}>
                <RipplePressable
                  accessibilityRole="button"
                  accessibilityLabel={`${expanded ? 'Réduire' : 'Ouvrir'} ${item.name}`}
                  accessibilityState={{ expanded }}
                  onPress={() =>
                    setExpandedPlaylistId(expanded ? null : item.id)
                  }
                  style={styles.playlistSummary}
                >
                  <TrackArtwork size={48} fallback="artist" />
                  <View style={styles.playlistText}>
                    <Text numberOfLines={1} style={[styles.playlistName, { color: theme.text }]}>
                      {item.name}
                    </Text>
                    <Text style={[styles.headingSubtitle, { color: theme.textSecondary }]}>
                      {item.tracks.length} morceau{item.tracks.length === 1 ? '' : 'x'}
                    </Text>
                  </View>
                  <Ionicons
                    name={expanded ? 'chevron-up' : 'chevron-down'}
                    size={19}
                    color={theme.textSecondary}
                  />
                </RipplePressable>
              </View>
              <View style={[styles.actions, { borderTopColor: theme.border }]}>
                <RipplePressable
                  accessibilityRole="button"
                  accessibilityLabel={`Ajouter des morceaux à ${item.name}`}
                  onPress={() => {
                    setActivePlaylistId(item.id);
                    setExpandedPlaylistId(item.id);
                  }}
                  style={styles.actionButton}
                >
                  <Ionicons name="add-circle-outline" size={19} color={theme.primary} />
                  <Text style={[styles.actionText, { color: theme.primary }]}>Ajouter</Text>
                </RipplePressable>
                <RipplePressable
                  accessibilityRole="button"
                  accessibilityLabel={`Renommer ${item.name}`}
                  onPress={() => {
                    setPlaylistName(item.name);
                    setEditingPlaylistId(item.id);
                  }}
                  style={styles.actionButton}
                >
                  <Ionicons name="pencil-outline" size={17} color={theme.textSecondary} />
                  <Text style={[styles.actionText, { color: theme.textSecondary }]}>Renommer</Text>
                </RipplePressable>
                <RipplePressable
                  accessibilityRole="button"
                  accessibilityLabel={`Supprimer ${item.name}`}
                  onPress={() => removePlaylist(item.id, item.name)}
                  style={styles.actionButton}
                >
                  <Ionicons name="trash-outline" size={17} color={theme.danger} />
                  <Text style={[styles.actionText, { color: theme.danger }]}>Supprimer</Text>
                </RipplePressable>
              </View>
              {expanded ? (
                <View style={styles.tracks}>
                  {item.tracks.length ? (
                    item.tracks.map((track, index) => (
                      <TrackListItem
                        key={track.mediaId}
                        track={track}
                        onPress={() => {
                          try {
                            TrackPlayer.setMediaItems(item.tracks, index);
                            TrackPlayer.play();
                            router.push('/now-playing');
                          } catch (error) {
                            Alert.alert('Lecture impossible', getPlaybackErrorMessage(error));
                          }
                        }}
                        onMorePress={() => {
                          try {
                            removeTrackFromPlaylist(item.id, track.mediaId);
                          } catch (error) {
                            Alert.alert('Suppression impossible', getPlaybackErrorMessage(error));
                          }
                        }}
                      />
                    ))
                  ) : (
                    <Text style={[styles.emptyPlaylist, { color: theme.textSecondary }]}>
                      Cette playlist est vide. Ajoutez-y des morceaux depuis votre bibliothèque.
                    </Text>
                  )}
                  {item.tracks.length ? (
                    <RipplePressable
                      accessibilityRole="button"
                      onPress={() => playPlaylist(item.id)}
                      style={[styles.playButton, { backgroundColor: theme.primary }]}
                    >
                      <Ionicons name="play" size={16} color={theme.white} />
                      <Text style={[styles.playLabel, { color: theme.white }]}>
                        Lire la playlist
                      </Text>
                    </RipplePressable>
                  ) : null}
                </View>
              ) : null}
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <TrackArtwork size={82} fallback="artist" />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>À vous de composer</Text>
            <Text style={[styles.emptyDescription, { color: theme.textSecondary }]}>
              Créez une playlist, puis ajoutez-y les morceaux de votre bibliothèque.
            </Text>
            <RipplePressable
              accessibilityRole="button"
              onPress={() => setCreateVisible(true)}
              style={[styles.createButton, { backgroundColor: theme.primary }]}
            >
              <Ionicons name="add" size={18} color={theme.white} />
              <Text style={[styles.createButtonLabel, { color: theme.white }]}>
                Créer une playlist
              </Text>
            </RipplePressable>
          </View>
        }
        contentContainerStyle={data.playlists.length === 0 ? styles.emptyList : styles.playlistList}
        showsVerticalScrollIndicator={false}
      />

      <Modal
        transparent
        animationType="fade"
        visible={createVisible || editingPlaylistId !== null}
        onRequestClose={closeNameModal}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.formModal, { backgroundColor: theme.backgroundElement }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              {editingPlaylist ? 'Renommer la playlist' : 'Nouvelle playlist'}
            </Text>
            <TextInput
              autoFocus
              accessibilityLabel="Nom de la playlist"
              value={playlistName}
              onChangeText={setPlaylistName}
              placeholder="Nom de la playlist"
              placeholderTextColor={theme.textSecondary}
              maxLength={60}
              returnKeyType="done"
              onSubmitEditing={savePlaylistName}
              style={[
                styles.nameInput,
                { color: theme.text, borderColor: theme.border },
              ]}
            />
            <View style={styles.modalActions}>
              <RipplePressable
                accessibilityRole="button"
                onPress={closeNameModal}
                style={styles.modalAction}
              >
                <Text style={[styles.cancelLabel, { color: theme.textSecondary }]}>Annuler</Text>
              </RipplePressable>
              <RipplePressable
                accessibilityRole="button"
                onPress={savePlaylistName}
                style={[styles.modalAction, { backgroundColor: theme.primary }]}
              >
                <Text style={[styles.saveLabel, { color: theme.white }]}>
                  {editingPlaylist ? 'Enregistrer' : 'Créer'}
                </Text>
              </RipplePressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        transparent
        animationType="slide"
        visible={activePlaylistId !== null}
        onRequestClose={() => setActivePlaylistId(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.addTracksModal, { backgroundColor: theme.background }]}>
            <View style={styles.addTracksHeader}>
              <View style={styles.headingCopy}>
                <Text style={[styles.modalTitle, { color: theme.text }]}>Ajouter des morceaux</Text>
                <Text numberOfLines={1} style={[styles.headingSubtitle, { color: theme.textSecondary }]}>
                  {activePlaylist?.name}
                </Text>
              </View>
              <RipplePressable
                accessibilityRole="button"
                accessibilityLabel="Fermer"
                onPress={() => setActivePlaylistId(null)}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={22} color={theme.text} />
              </RipplePressable>
            </View>
            <FlatList
              data={library.tracks}
              keyExtractor={(track) => track.mediaId}
              renderItem={({ item }) => {
                const alreadyAdded = activePlaylist?.tracks.some(
                  (track) => track.mediaId === item.mediaId
                );
                return (
                  <View style={styles.addTrackRow}>
                    <View style={styles.addTrackContent}>
                      <TrackListItem
                        track={item}
                        onPress={() => addTrack(item.mediaId)}
                        onMorePress={() => addTrack(item.mediaId)}
                      />
                    </View>
                    <Ionicons
                      name={alreadyAdded ? 'checkmark-circle' : 'add-circle-outline'}
                      size={22}
                      color={alreadyAdded ? theme.success : theme.primary}
                    />
                  </View>
                );
              }}
              onEndReached={library.loadMore}
              onEndReachedThreshold={0.4}
              ListEmptyComponent={
                <Text style={[styles.emptyDescription, { color: theme.textSecondary }]}>
                  {library.status === 'loading'
                    ? 'Chargement des morceaux…'
                    : library.error ?? 'Aucun morceau disponible dans les dossiers Music ou Download.'}
                </Text>
              }
              contentContainerStyle={styles.addTrackList}
            />
            {library.loadingMore ? (
              <Text style={[styles.headingSubtitle, { color: theme.textSecondary }]}>
                Chargement…
              </Text>
            ) : null}
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  error: {
    marginBottom: 8,
    fontSize: 12,
  },
  pageHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  headingCopy: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  headingTitle: {
    fontSize: 21,
    fontWeight: '800',
  },
  headingSubtitle: {
    fontSize: 12,
  },
  addButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
    borderRadius: 21,
  },
  playlistList: {
    paddingBottom: 14,
    gap: 12,
  },
  playlistCard: {
    overflow: 'hidden',
    borderRadius: 18,
    paddingHorizontal: 10,
  },
  playlistHeader: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
  },
  playlistSummary: {
    flex: 1,
    minWidth: 0,
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 0,
  },
  playlistText: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  playlistName: {
    fontSize: 14,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingVertical: 5,
  },
  actionButton: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 7,
  },
  actionText: {
    fontSize: 11,
    fontWeight: '600',
  },
  tracks: {
    paddingBottom: 10,
  },
  emptyPlaylist: {
    paddingVertical: 14,
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 18,
  },
  playButton: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    marginTop: 6,
    borderRadius: 20,
  },
  playLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  emptyList: {
    flexGrow: 1,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingBottom: 48,
  },
  emptyTitle: {
    marginTop: 20,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '800',
  },
  emptyDescription: {
    maxWidth: 300,
    marginTop: 10,
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 20,
  },
  createButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 20,
    paddingHorizontal: 16,
    borderRadius: 22,
  },
  createButtonLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  formModal: {
    borderRadius: 22,
    padding: 20,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  nameInput: {
    minHeight: 48,
    marginTop: 18,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderRadius: 12,
    fontSize: 14,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 18,
  },
  modalAction: {
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  cancelLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  saveLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  addTracksModal: {
    height: '82%',
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  addTracksHeader: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addTrackList: {
    flexGrow: 1,
    paddingBottom: 12,
  },
  addTrackRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addTrackContent: {
    flex: 1,
    minWidth: 0,
  },
});
