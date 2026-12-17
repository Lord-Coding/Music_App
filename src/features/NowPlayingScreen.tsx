import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import TrackPlayer, {
  RepeatMode,
  useActiveMediaItem,
  useIsPlaying,
  useProgress,
} from '@rntp/player';
import Slider from '@react-native-community/slider';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { RipplePressable } from '@/components/RipplePressable';
import ScreenContainer from '@/components/ScreenContainer';
import TrackArtwork from '@/components/TrackArtwork';
import { useLibraryData } from '@/contexts/library-data-context';
import { useTheme } from '@/hooks/use-theme';
import {
  formatDuration,
  getPlaybackErrorMessage,
  getTrackArtist,
  getTrackTitle,
} from '@/utils/music';

export default function NowPlayingScreen() {
  const theme = useTheme();
  const track = useActiveMediaItem();
  const playing = useIsPlaying();
  const progress = useProgress(0.5);
  const { isFavorite, toggleFavorite } = useLibraryData();
  const [repeatMode, setRepeatMode] = useState(() => TrackPlayer.getRepeatMode());
  const [shuffleEnabled, setShuffleEnabled] = useState(() => TrackPlayer.isShuffleEnabled());
  const { width, height } = useWindowDimensions();
  const artworkSize = Math.max(280, Math.min(width - 40, 320, height * 0.4));
  const [volume, setVolume] = useState(() => TrackPlayer.getVolume());
  const favorite = track?.mediaId ? isFavorite(track.mediaId) : false;
  const [volumeVisible, setVolumeVisible] = useState(false);

  const runPlaybackAction = (action: () => void) => {
    try {
      action();
    } catch (error) {
      Alert.alert('Lecture impossible', getPlaybackErrorMessage(error));
    }
  };

  const cycleRepeatMode = () => {
    const nextMode =
      repeatMode === RepeatMode.Off
        ? RepeatMode.One
        : repeatMode === RepeatMode.One
          ? RepeatMode.All
          : RepeatMode.Off;
    runPlaybackAction(() => {
      TrackPlayer.setRepeatMode(nextMode);
      setRepeatMode(nextMode);
    });
  };

  const toggleShuffle = () => {
    const nextEnabled = !shuffleEnabled;
    runPlaybackAction(() => {
      TrackPlayer.setShuffleEnabled(nextEnabled);
      setShuffleEnabled(nextEnabled);
    });
  };

  const toggleCurrentFavorite = () => {
    if (!track) return;
    try {
      toggleFavorite(track);
    } catch (error) {
      Alert.alert('Favori impossible', getPlaybackErrorMessage(error));
    }
  };

  const repeatLabel = {
    [RepeatMode.Off]: 'Répétition désactivée',
    [RepeatMode.One]: 'Répéter ce morceau',
    [RepeatMode.All]: 'Répéter toute la file',
  }[repeatMode];

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <RipplePressable
          accessibilityRole="button"
          accessibilityLabel="Fermer le lecteur"
          hitSlop={10}
          onPress={() => router.back()}
          style={styles.headerButton}
        >
          <Ionicons name="chevron-down" size={25} color={theme.text} />
        </RipplePressable>
        <View style={styles.headerTitles}>
          <Text numberOfLines={1} style={[styles.overline, { color: theme.textSecondary }]}>
            LECTURE EN COURS
          </Text>
          <Text numberOfLines={1} style={[styles.headerTitle, { color: theme.text }]}>YGG-Beat</Text>
        </View>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <RipplePressable
            accessibilityRole="button"
            accessibilityLabel={volumeVisible ? "Fermer la section volume" : "Ouvrir la section volume"}
            accessibilityState={{ selected: volumeVisible }}
            hitSlop={10}
            onPress={() => setVolumeVisible((visible) => !visible)}
            style={styles.headerButton}
          >
            <Ionicons name="volume-high" size={23} color={theme.text} />
          </RipplePressable>
          <RipplePressable
            accessibilityRole="button"
            accessibilityLabel="Ouvrir la file d’attente"
            hitSlop={10}
            onPress={() => router.push('./queue')}
            style={styles.headerButton}
          >
            <Ionicons name="list" size={23} color={theme.text} />
          </RipplePressable>
        </View>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentInner}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.artworkContainer}>
          <TrackArtwork
            size={artworkSize}
            prominent
            artworkUrl={track?.artworkUrl}
          />
        </View>

        <View style={styles.trackDetails}>
          <View style={styles.trackCopy}>
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              style={[styles.trackTitle, { color: theme.text }]}
            >
              {getTrackTitle(track)}
            </Text>
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              style={[styles.trackArtist, { color: theme.textSecondary }]}
            >
              {getTrackArtist(track)}
            </Text>
          </View>
          <RipplePressable
            accessibilityRole="button"
            accessibilityLabel={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            accessibilityState={{ selected: favorite }}
            disabled={!track}
            onPress={toggleCurrentFavorite}
            style={styles.favoriteButton}
          >
            <Ionicons
              name={favorite ? 'heart' : 'heart-outline'}
              size={25}
              color={favorite ? theme.primary : theme.textSecondary}
            />
          </RipplePressable>
        </View>

        <View style={styles.progressSection}>
          <Slider
            accessibilityLabel="Progression du morceau"
            minimumValue={0}
            maximumValue={Math.max(progress.duration, 1)}
            value={Math.min(progress.position, progress.duration)}
            disabled={!track || progress.duration <= 0}
            minimumTrackTintColor={theme.primary}
            maximumTrackTintColor={theme.inactive}
            thumbTintColor={theme.primary}
            step={0}
            onSlidingComplete={(value) =>
              runPlaybackAction(() => TrackPlayer.seekTo(value))
            }
          />
          <View style={styles.timeLabels}>
            <Text
              numberOfLines={1}
              style={[styles.time, styles.elapsedTime, { color: theme.textSecondary }]}
            >
              {formatDuration(progress.position)}
            </Text>
            <Text
              numberOfLines={1}
              style={[styles.time, styles.remainingTime, { color: theme.textSecondary }]}
            >
              -{formatDuration(Math.max(progress.duration - progress.position, 0))}
            </Text>
          </View>
        </View>

        <View style={styles.controls}>
          <RipplePressable
            accessibilityRole="button"
            accessibilityLabel={repeatLabel}
            onPress={cycleRepeatMode}
            style={styles.optionButton}
          >
            <MaterialCommunityIcons
              name={
                repeatMode === RepeatMode.Off
                  ? 'repeat-off'
                  : repeatMode === RepeatMode.One
                    ? 'repeat-once'
                    : 'repeat'
              }
              size={26}
              color={repeatMode === RepeatMode.Off ? theme.textSecondary : theme.primary}
            />
          </RipplePressable>
          <RipplePressable
            accessibilityRole="button"
            accessibilityLabel="Piste précédente"
            hitSlop={12}
            onPress={() => runPlaybackAction(() => TrackPlayer.skipToPrevious())}
            style={styles.transportButton}
          >
            <Ionicons name="play-skip-back" size={30} color={theme.text} />
          </RipplePressable>
          <RipplePressable
            accessibilityRole="button"
            accessibilityLabel={playing ? 'Mettre en pause' : 'Reprendre la lecture'}
            onPress={() =>
              runPlaybackAction(() => (playing ? TrackPlayer.pause() : TrackPlayer.play()))
            }
            style={[styles.playButton, { backgroundColor: theme.primary }]}
          >
            <Ionicons
              name={playing ? 'pause' : 'play'}
              size={30}
              color={theme.white}
              style={!playing ? styles.playIcon : undefined}
            />
          </RipplePressable>
          <RipplePressable
            accessibilityRole="button"
            accessibilityLabel="Piste suivante"
            hitSlop={12}
            onPress={() => runPlaybackAction(() => TrackPlayer.skipToNext())}
            style={styles.transportButton}
          >
            <Ionicons name="play-skip-forward" size={30} color={theme.text} />
          </RipplePressable>
          <RipplePressable
            accessibilityRole="button"
            accessibilityLabel={
              shuffleEnabled
                ? 'Désactiver la lecture aléatoire'
                : 'Activer la lecture aléatoire'
            }
            accessibilityState={{ selected: shuffleEnabled }}
            onPress={toggleShuffle}
            style={styles.optionButton}
          >
            <MaterialCommunityIcons
              name="shuffle-variant"
              size={26}
              color={shuffleEnabled ? theme.primary : theme.textSecondary}
            />
          </RipplePressable>
        </View>

        {volumeVisible ? (
          <View style={styles.volumeSection}>
            <Ionicons name="volume-low" size={20} color={theme.textSecondary} />
            <Slider
              accessibilityLabel="Volume"
              minimumValue={0}
              maximumValue={1}
              value={volume}
              minimumTrackTintColor={theme.primary}
              maximumTrackTintColor={theme.inactive}
              thumbTintColor={theme.primary}
              step={0}
              onValueChange={(value) =>
                runPlaybackAction(() => TrackPlayer.setVolume(value))
              }
              onSlidingComplete={(value) => {
                setVolume(value);
                runPlaybackAction(() => TrackPlayer.setVolume(value));
              }}
              style={styles.volumeSlider}
            />
            <Ionicons name="volume-high" size={20} color={theme.textSecondary} />
          </View>
        ) : null}

        {!track ? (
          <Text style={[styles.noTrack, { color: theme.textSecondary }]}>
            Sélectionnez un morceau dans votre bibliothèque pour commencer.
          </Text>
        ) : null}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitles: {
    alignItems: 'center',
  },
  overline: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.4,
  },
  headerTitle: {
    marginTop: 3,
    fontSize: 13,
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  contentInner: {
    flexGrow: 0.5,
    justifyContent: 'center',
    paddingBottom: 20,
  },
  artworkContainer: {
    alignItems: 'center',
    marginBottom: 26,
  },
  trackDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  trackCopy: {
    flex: 1,
    minWidth: 0,
  },
  trackTitle: {
    fontSize: 21,
    fontWeight: '800',
  },
  trackArtist: {
    marginTop: 5,
    fontSize: 14,
  },
  favoriteButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressSection: {
    marginTop: 50,
  },
  timeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16
  },
  time: {
    fontVariant: ['tabular-nums'],
    fontSize: 11,
  },
  elapsedTime: {
    minWidth: 36,
  },
  remainingTime: {
    minWidth: 44,
    textAlign: 'right',
  },
  playbackOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  optionButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginVertical: 16,
  },
  transportButton: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButton: {
    width: 68,
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 34,
  },
  playIcon: {
    marginLeft: 4,
  },
  volumeSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  volumeSlider: {
    flex: 1,
  },
  noTrack: {
    marginTop: 20,
    textAlign: 'center',
    fontSize: 13,
  },
});
