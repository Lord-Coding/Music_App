package expo.modules.yggaudiometadata

import android.content.Context
import android.media.MediaMetadataRetriever
import android.net.Uri
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.io.FileOutputStream
import java.security.MessageDigest

class YggAudioMetadataModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("YggAudioMetadata")

    AsyncFunction("extractMetadata") { uris: List<String> ->
      val context = requireNotNull(appContext.reactContext)
      uris.map { uri -> extractMetadata(context, uri) }
    }
  }

  private fun extractMetadata(context: Context, uri: String): Map<String, Any?> {
    val result = mutableMapOf<String, Any?>("uri" to uri)
    val retriever = MediaMetadataRetriever()

    try {
      retriever.setDataSource(context, Uri.parse(uri))
      retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_TITLE)
        ?.trim()
        ?.takeIf { it.isNotEmpty() }
        ?.let { result["title"] = it }
      retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_ARTIST)
        ?.trim()
        ?.takeIf { it.isNotEmpty() }
        ?.let { result["artist"] = it }
      retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_ALBUM)
        ?.trim()
        ?.takeIf { it.isNotEmpty() }
        ?.let { result["albumTitle"] = it }

      retriever.embeddedPicture?.let { artwork ->
        try {
          val directory = File(context.filesDir, "track-artwork")
          if (!directory.exists() && !directory.mkdirs()) {
            throw IllegalStateException("Impossible de créer le cache des pochettes.")
          }

          val extension = if (artwork.isPng()) "png" else "jpg"
          val digest = MessageDigest.getInstance("SHA-256")
            .digest(artwork)
            .joinToString("") { "%02x".format(it) }
          val filename = "$digest.$extension"
          val artworkFile = File(directory, filename)
          if (!artworkFile.exists()) {
            FileOutputStream(artworkFile).use { output -> output.write(artwork) }
          }
          result["artworkUrl"] = Uri.fromFile(artworkFile).toString()
        } catch (error: Exception) {
          result["artworkError"] = error.message ?: "Impossible d’enregistrer la pochette."
        }
      }
    } catch (error: Exception) {
      result["metadataError"] = error.message ?: "Impossible de lire les métadonnées audio."
    } finally {
      retriever.release()
    }

    return result
  }

  private fun ByteArray.isPng(): Boolean {
    val signature = byteArrayOf(
      0x89.toByte(), 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A
    )
    return size >= signature.size && copyOfRange(0, signature.size).contentEquals(signature)
  }
}
