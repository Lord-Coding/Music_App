import { NativeModule, requireOptionalNativeModule } from 'expo';

export type AudioMetadata = {
  uri: string;
  title?: string;
  artist?: string;
  albumTitle?: string;
  artworkUrl?: string;
  metadataError?: string;
  artworkError?: string;
};

type YggAudioMetadataEvents = Record<never, never>;

declare class YggAudioMetadataNativeModule extends NativeModule<YggAudioMetadataEvents> {
  extractMetadata(uris: string[]): Promise<AudioMetadata[]>;
}

const YggAudioMetadata = requireOptionalNativeModule<YggAudioMetadataNativeModule>(
  'YggAudioMetadata'
);

export async function extractAudioMetadata(uris: string[]): Promise<AudioMetadata[]> {
  if (!YggAudioMetadata) {
    throw new Error(
      'Le module de métadonnées audio est absent du binaire. Recréez le build de développement.'
    );
  }

  return YggAudioMetadata.extractMetadata(uris);
}
