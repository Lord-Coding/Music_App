import TrackPlayer from '@rntp/player';

import { registerPlaybackSession } from './src/services/playback-service';

TrackPlayer.registerPlaybackSession(registerPlaybackSession);

require('expo-router/entry');
