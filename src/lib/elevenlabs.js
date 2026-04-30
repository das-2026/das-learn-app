// ElevenLabs Text-to-Speech utility
// Docs: https://elevenlabs.io/docs/api-reference/text-to-speech

const API_KEY = import.meta.env.VITE_ELEVENLABS_API_KEY;

// Rachel — clear, professional, educator-friendly voice
export const DEFAULT_VOICE_ID = "21m00Tcm4TlvDq8ikWAM";

// In-memory cache: text → blob URL (survives re-renders, freed on page unload)
const audioCache = new Map();

/**
 * Fetch TTS audio from ElevenLabs and return a blob URL ready for <Audio> / new Audio().
 * Results are cached so the same text isn't re-fetched on repeat plays.
 */
export async function fetchSpeech(text, voiceId = DEFAULT_VOICE_ID) {
  const cacheKey = `${voiceId}::${text}`;
  if (audioCache.has(cacheKey)) return audioCache.get(cacheKey);

  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
    {
      method: "POST",
      headers: {
        "xi-api-key": API_KEY,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        model_id: "eleven_multilingual_v2",
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
          style: 0.2,
          use_speaker_boost: true,
        },
      }),
    }
  );

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`ElevenLabs ${response.status}: ${detail}`);
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  audioCache.set(cacheKey, url);
  return url;
}
