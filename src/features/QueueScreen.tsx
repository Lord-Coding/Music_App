import { Ionicons } from '@expo/vector-icons';
import TrackPlayer, { Event, type MediaItem } from '@rntp/player';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import AppHeader from '@/components/AppHeader';
import { RipplePressable } from '@/components/RipplePressable';
import ScreenContainer from '@/components/ScreenContainer';
import TrackArtwork from '@/components/TrackArtwork';
import { useTheme } from '@/hooks/use-theme';
import { getPlaybackErrorMessage, getTrackArtist, getTrackTitle } from '@/utils/music';

export default function QueueScreen() {
  const theme = useTheme();
  const [queue, setQueue] = useState<MediaItem[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refreshQueue = useCallback(() => {
    try {
      setQueue(TrackPlayer.getQueue());
      setActiveIndex(TrackPlayer.getActiveMediaItemIndex());
      setError(null);
    } catch (queueError) {
      setError(getPlaybackErrorMessage(queueError));
    }
  }, []);

  useEffect(() => {
    const queueSubscription = TrackPlayer.addEventListener(
      Event.QueueChanged,
      refreshQueue
    );
    const transitionSubscription = TrackPlayer.addEventListener(
      Event.MediaItemTransition,
      ({ index }) => {
        setActiveIndex(index);
        refreshQueue();
      }
    );
    const metadataSubscription = TrackPlayer.addEventListener(
      Event.MediaMetadataChanged,
      refreshQueue
    );
    let active = true;
    void Promise.resolve().then(() => {
      if (active) refreshQueue();
    });

    return () => {
      active = false;
      queueSubscription.remove();
      transitionSubscription.remove();
      metadataSubscription.remove();
    };
  }, [refreshQueue]);

  const removeTrack = (index: number) => {
    Alert.alert('Retirer ce morceau ?', getTrackTitle(queue[index] ?? null), [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Retirer',
        style: 'destructive',
        onPress: () => {
          try {
            TrackPlayer.removeMediaItem(index);
            refreshQueue();
          } catch (removeError) {
            Alert.alert('Action impossible', getPlaybackErrorMessage(removeError));
          }
        },
      },
    ]);
  };

  return (
    <ScreenContainer>
      <AppHeader title="File d’attente" />
      <View style={styles.summary}>
        <View>
          <Text style={[styles.title, { color: theme.text }]}>À suivre</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            {queue.length} morceau{queue.length === 1 ? '' : 'x'}
          </Text>
        </View>
        <RipplePressable
          accessibilityRole="button"
          accessibilityLabel="Fermer la file d’attente"
          onPress={() => router.back()}
          style={styles.closeButton}
        >
          <Ionicons name="close" size={22} color={theme.text} />
        </RipplePressable>
      </View>

      {error ? (
        <Text style={[styles.error, { color: theme.danger }]}>{error}</Text>
      ) : null}

      <FlatList
        data={queue}
        keyExtractor={(item, index) => item.mediaId ?? item.url.toString() + index}
        renderItem={({ item, index }) => {
          const isActive = index === activeIndex;
          return (
            <View
              style={[
                styles.row,
                isActive && { backgroundColor: theme.backgroundElement },
              ]}
            >
              <RipplePressable
                accessibilityRole="button"
                accessibilityLabel={`Lire ${getTrackTitle(item)}`}
                accessibilityState={{ selected: isActive }}
                onPress={() => {
                  try {
                    TrackPlayer.skipToIndex(index);
                    router.back();
                  } catch (playError) {
                    Alert.alert('Lecture impossible', getPlaybackErrorMessage(playError));
                  }
                }}
                style={[styles.rowTrack, { borderRadius: 0 }]}
              >
                <TrackArtwork size={48} artworkUrl={item.artworkUrl} />
                <View style={styles.metadata}>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.trackTitle,
                      { color: isActive ? theme.primary : theme.text },
                    ]}
                  >
                    {getTrackTitle(item)}
                  </Text>
                  {isActive ? (
                    <Text style={[styles.nowPlaying, { color: theme.primary }]}>
                      En cours de lecture
                    </Text>
                  ) : null}
                  <Text numberOfLines={1} style={[styles.artist, { color: theme.textSecondary }]}>
                    {getTrackArtist(item)}
                  </Text>
                </View>
              </RipplePressable>
              <RipplePressable
                accessibilityRole="button"
                accessibilityLabel={`Retirer ${getTrackTitle(item)} de la file`}
                hitSlop={8}
                onPress={() => removeTrack(index)}
                style={styles.removeButton}
              >
                <Ionicons name="close-circle-outline" size={21} color={theme.textSecondary} />
              </RipplePressable>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="list-outline" size={36} color={theme.textSecondary} />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              La file est vide
            </Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Ajoutez des morceaux depuis votre bibliothèque.
            </Text>
          </View>
        }
        contentContainerStyle={queue.length === 0 ? styles.emptyList : styles.queueList}
        showsVerticalScrollIndicator={false}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 14,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    marginTop: 5,
    fontSize: 12,
  },
  closeButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  error: {
    marginBottom: 8,
    fontSize: 12,
  },
  queueList: {
    paddingBottom: 12,
  },
  emptyList: {
    flexGrow: 1,
  },
  row: {
    minHeight: 66,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 8,
  },
  rowTrack: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 8,
  },
  metadata: {
    flex: 1,
    minWidth: 0,
  },
  trackTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  nowPlaying: {
    marginTop: 3,
    fontSize: 10,
    fontWeight: '700',
  },
  artist: {
    marginTop: 4,
    fontSize: 11,
  },
  removeButton: {
    width: 42,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  emptyTitle: {
    marginTop: 14,
    fontSize: 16,
    fontWeight: '700',
  },
});
