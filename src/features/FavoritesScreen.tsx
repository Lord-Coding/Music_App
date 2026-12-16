import { Ionicons } from '@expo/vector-icons';
import TrackPlayer from '@rntp/player';
import { router } from 'expo-router';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';

import AppHeader from '@/components/AppHeader';
import { RipplePressable } from '@/components/RipplePressable';
import ScreenContainer from '@/components/ScreenContainer';
import TrackArtwork from '@/components/TrackArtwork';
import TrackListItem from '@/components/TrackListItem';
import { useLibraryData } from '@/contexts/library-data-context';
import { useTheme } from '@/hooks/use-theme';
import { getPlaybackErrorMessage } from '@/utils/music';

export default function FavoritesScreen() {
  const theme = useTheme();
  const { data, storageError, toggleFavorite } = useLibraryData();

  const playFavorite = (index: number) => {
    try {
      TrackPlayer.setMediaItems(data.favorites, index);
      TrackPlayer.play();
      router.push('/now-playing');
    } catch (error) {
      Alert.alert('Lecture impossible', getPlaybackErrorMessage(error));
    }
  };

  const removeFavorite = (mediaId: string) => {
    const track = data.favorites.find((favorite) => favorite.mediaId === mediaId);
    if (!track) return;
    try {
      toggleFavorite(track);
    } catch (error) {
      Alert.alert('Favoris indisponibles', getPlaybackErrorMessage(error));
    }
  };

  return (
    <ScreenContainer>
      <AppHeader title="Favoris" />
      {storageError ? (
        <Text style={[styles.error, { color: theme.danger }]}>
          Stockage local indisponible : {storageError}
        </Text>
      ) : null}
      <FlatList
        data={data.favorites}
        keyExtractor={(track) => track.mediaId}
        renderItem={({ item, index }) => (
          <TrackListItem
            track={item}
            onPress={() => playFavorite(index)}
            onMorePress={() => removeFavorite(item.mediaId)}
          />
        )}
        ListHeaderComponent={
          data.favorites.length > 0 ? (
            <View style={styles.heading}>
              <Text numberOfLines={1} style={[styles.title, { color: theme.text }]}>Vos morceaux préférés</Text>
              <Text numberOfLines={1} style={[styles.subtitle, { color: theme.textSecondary }]}>
                {data.favorites.length} morceau{data.favorites.length === 1 ? '' : 'x'}
              </Text>
            </View>
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <TrackArtwork size={82} fallback="artist" />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>Gardez vos essentiels</Text>
            <Text style={[styles.emptyDescription, { color: theme.textSecondary }]}>
              Ajoutez un morceau en favori depuis le lecteur ou ses options pour le retrouver ici.
            </Text>
            <RipplePressable
              accessibilityRole="button"
              onPress={() => router.replace('/')}
              style={[styles.button, { backgroundColor: theme.primary }]}
            >
              <Ionicons name="musical-notes" size={17} color={theme.white} />
              <Text style={[styles.buttonText, { color: theme.white }]}>
                Parcourir la bibliothèque
              </Text>
            </RipplePressable>
          </View>
        }
        contentContainerStyle={data.favorites.length === 0 ? styles.emptyList : styles.list}
        showsVerticalScrollIndicator={false}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  error: {
    marginBottom: 8,
    fontSize: 12,
  },
  list: {
    flexGrow: 1,
  },
  heading: {
    paddingVertical: 12,
  },
  title: {
    textAlign: 'center',
    fontSize: 19,
    fontWeight: '800',
  },
  subtitle: {
    marginTop: 6,
    textAlign: 'center',
    fontSize: 12,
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
  description: {
    maxWidth: 290,
    marginTop: 10,
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 21,
  },
  button: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 22,
    paddingHorizontal: 18,
    borderRadius: 24,
  },
  buttonText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
