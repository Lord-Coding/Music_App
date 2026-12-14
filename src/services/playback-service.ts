import TrackPlayer, { Event, PlayerCommand } from '@rntp/player';
import { Platform } from 'react-native';
import {
  readPlaybackSession,
  toSavedTrack,
  writePlaybackSession,
  type SavedTrack,
  type SavedPlaybackSession,
} from '@/services/library-storage';

export function registerPlaybackSession() {
  let savedSession: SavedPlaybackSession | null = null;
  try {
    savedSession = readPlaybackSession();
  } catch (error) {
    console.error('Impossible de lire la session de lecture enregistrée.', error);
  }

  TrackPlayer.setupPlayer({
    contentType: 'music',
    handleAudioBecomingNoisy: true,
    ...(Platform.OS === 'web'
      ? {}
      : { progressSync: { intervalSeconds: 5 } }),
    cache: {
      maxSizeBytes: 256 * 1024 * 1024,
      preloading: { window: 1 },
    },
  });

  TrackPlayer.setCommands({
    capabilities: [
      PlayerCommand.PlayPause,
      PlayerCommand.Next,
      PlayerCommand.Previous,
      PlayerCommand.Seek,
    ],
    handling: 'js',
  });

  if (savedSession?.queue.length) {
    try {
      TrackPlayer.setMediaItems(
        savedSession.queue,
        savedSession.activeIndex ?? 0
      );
      TrackPlayer.setRepeatMode(savedSession.repeatMode);
      TrackPlayer.setShuffleEnabled(savedSession.shuffle);
      if (savedSession.position > 0) {
        TrackPlayer.seekTo(savedSession.position);
      }
      if (savedSession.wasPlaying) {
        TrackPlayer.play();
      }
    } catch (error) {
      console.error('Impossible de restaurer la session de lecture.', error);
    }
  }

  const persistSession = (position?: number) => {
    try {
      const queue = TrackPlayer.getQueue();
      if (queue.length === 0) {
        writePlaybackSession(null);
        return;
      }

      const savedQueue: SavedTrack[] = [];
      for (const item of queue) {
        const savedItem = toSavedTrack(item);
        if (!savedItem) {
          throw new Error('Un morceau de la file ne peut pas être enregistré.');
        }
        savedQueue.push(savedItem);
      }

      const progress = TrackPlayer.getProgress();
      writePlaybackSession({
        queue: savedQueue,
        activeIndex: TrackPlayer.getActiveMediaItemIndex(),
        position: position ?? progress.position,
        wasPlaying: TrackPlayer.isPlaying(),
        repeatMode: TrackPlayer.getRepeatMode(),
        shuffle: TrackPlayer.isShuffleEnabled(),
      });
    } catch (error) {
      console.error('Impossible d’enregistrer la session de lecture.', error);
    }
  };

  TrackPlayer.addEventListener(Event.QueueChanged, () => persistSession());
  TrackPlayer.addEventListener(Event.MediaItemTransition, () => persistSession());
  TrackPlayer.addEventListener(Event.IsPlayingChanged, () => persistSession());
  TrackPlayer.addEventListener(Event.PlaybackProgressUpdated, ({ position }) =>
    persistSession(position)
  );

  TrackPlayer.addEventListener(Event.RemotePlay, () => TrackPlayer.play());
  TrackPlayer.addEventListener(Event.RemotePause, () => TrackPlayer.pause());
  TrackPlayer.addEventListener(Event.RemoteNext, () =>
    TrackPlayer.skipToNext()
  );
  TrackPlayer.addEventListener(Event.RemotePrevious, () =>
    TrackPlayer.skipToPrevious()
  );
  TrackPlayer.addEventListener(Event.RemoteSeek, ({ position }) =>
    TrackPlayer.seekTo(position)
  );
}
