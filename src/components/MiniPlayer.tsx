import { Ionicons } from '@expo/vector-icons';
import TrackPlayer, {
  useActiveMediaItem,
  useIsPlaying,
} from '@rntp/player';
import { router } from 'expo-router';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import TrackArtwork from '@/components/TrackArtwork';
import { getPlaybackErrorMessage, getTrackArtist, getTrackTitle } from '@/utils/music';
import { useTheme } from '@/hooks/use-theme';

export default function MiniPlayer() {
  const theme = useTheme();
  const track = useActiveMediaItem();
  const playing = useIsPlaying();

  if (!track) return null;

  const runPlaybackAction = (action: () => void) => {
    try {
      action();
    } catch (error) {
      Alert.alert('Lecture impossible', getPlaybackErrorMessage(error));
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.border }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Ouvrir le lecteur : ${getTrackTitle(track)}`}
        onPress={() => router.push('../now-playing')}
        style={styles.track}
      >
        <TrackArtwork size={44} circular artworkUrl={track.artworkUrl} />
        <View style={styles.metadata}>
          <Text numberOfLines={1} style={[styles.title, { color: theme.text }]}>
            {getTrackTitle(track)}
          </Text>
          <Text numberOfLines={1} style={[styles.artist, { color: theme.textSecondary }]}>
            {getTrackArtist(track)}
          </Text>
        </View>
      </Pressable>

      <View style={styles.controls}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Piste précédente"
          hitSlop={8}
          onPress={() => runPlaybackAction(() => TrackPlayer.skipToPrevious())}
          style={styles.control}
        >
          <Ionicons name="play-skip-back" size={20} color={theme.text} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={playing ? 'Mettre en pause' : 'Reprendre la lecture'}
          hitSlop={8}
          onPress={() =>
            runPlaybackAction(() => (playing ? TrackPlayer.pause() : TrackPlayer.play()))
          }
          style={styles.control}
        >
          <Ionicons name={playing ? 'pause' : 'play'} size={22} color={theme.primary} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Piste suivante"
          hitSlop={8}
          onPress={() => runPlaybackAction(() => TrackPlayer.skipToNext())}
          style={styles.control}
        >
          <Ionicons name="play-skip-forward" size={20} color={theme.text} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  track: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  metadata: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
  },
  artist: {
    marginTop: 3,
    fontSize: 11,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
  },
  control: {
    minWidth: 34,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
