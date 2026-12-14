import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import type { MediaUrl } from '@rntp/player';

import TrackArtwork from '@/components/TrackArtwork';
import { formatDuration, getTrackArtist } from '@/utils/music';
import { useTheme } from '@/hooks/use-theme';
import { RipplePressable } from './RipplePressable';

type TrackListItemProps = {
  track: {
    mediaId: string;
    url: string;
    title: string;
    artist?: string;
    duration?: number;
    artworkUrl?: MediaUrl;
  };
  onPress: () => void;
  onMorePress: () => void;
};

export default function TrackListItem({
  track,
  onPress,
  onMorePress,
}: TrackListItemProps) {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <RipplePressable
        accessibilityRole="button"
        accessibilityLabel={`Lire ${track.title}, ${getTrackArtist(track)}`}
        onPress={onPress}
        style={({ pressed }) => [
          styles.trackButton,
          { borderRadius: 0 },
          pressed && styles.pressed,
        ]}
      >
        <TrackArtwork size={50} artworkUrl={track.artworkUrl} />
        <View style={styles.metadata}>
          <Text numberOfLines={1} style={[styles.title, { color: theme.text }]}>
            {track.title}
          </Text>
          <Text numberOfLines={1} style={[styles.artist, { color: theme.textSecondary }]}>
            {getTrackArtist(track)}
          </Text>
        </View>
        <Text style={[styles.duration, { color: theme.textSecondary }]}>
          {formatDuration(track.duration)}
        </Text>
      </RipplePressable>

      <RipplePressable
        accessibilityRole="button"
        accessibilityLabel={`Options pour ${track.title}`}
        onPress={onMorePress}
        style={styles.moreButton}
      >
        <Ionicons name="ellipsis-vertical" size={18} color={theme.textSecondary} />
      </RipplePressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 70,
    flexDirection: 'row',
    alignItems: 'center',
  },
  trackButton: {
    flex: 1,
    minWidth: 0,
    minHeight: 70,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 9,
  },
  metadata: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
  },
  artist: {
    marginTop: 4,
    fontSize: 12,
  },
  duration: {
    fontVariant: ['tabular-nums'],
    fontSize: 12,
  },
  moreButton: {
    width: 40,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  pressed: {
    opacity: 0.72,
  },
});
