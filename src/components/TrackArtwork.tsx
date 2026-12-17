import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import type { MediaUrl } from '@rntp/player';

import { useTheme } from '@/hooks/use-theme';

const UNKNOWN_TRACK = require('../../assets/images/unknown_track.png');
const UNKNOWN_ARTIST = require('../../assets/images/unknown_artist.png');

type TrackArtworkProps = {
  size: number;
  prominent?: boolean;
  circular?: boolean;
  fallback?: 'track' | 'artist';
  artworkUrl?: MediaUrl;
};

export default function TrackArtwork({
  size,
  prominent = false,
  circular = false,
  fallback = 'track',
  artworkUrl,
}: TrackArtworkProps) {
  const theme = useTheme();
  const imageSource = typeof artworkUrl === 'string' || typeof artworkUrl === 'number'
    ? artworkUrl
    : artworkUrl
      ? typeof artworkUrl.uri === 'number'
        ? artworkUrl.uri
        : { uri: artworkUrl.uri, headers: artworkUrl.headers }
      : null;

  return (
    <View
      accessibilityElementsHidden
      style={[
        styles.artwork,
        {
          width: size,
          height: size,
          borderRadius: circular ? 99 : prominent ? 24 : 12,
          backgroundColor: theme.inactive,
        },
      ]}
    >
      <Image
        source={imageSource ?? (fallback === 'track' ? UNKNOWN_TRACK : UNKNOWN_ARTIST)}
        contentFit="cover"
        cachePolicy="memory-disk"
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  artwork: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
