import * as Speech from 'expo-speech';

// iOS AVSpeechSynthesizer is unreliable on very long single utterances, so we
// split the script into small chunks and let expo-speech queue them.
const MAX_CHUNK_CHARS = 220;

/** Split a script into speakable chunks at sentence boundaries. */
export function chunkScript(script: string): string[] {
  const sentences = script
    .replace(/\s+/g, ' ')
    .trim()
    .split(/(?<=[.!?])\s+/);

  const chunks: string[] = [];
  let current = '';
  for (const sentence of sentences) {
    if (!sentence) continue;
    if (sentence.length > MAX_CHUNK_CHARS) {
      // Hard-wrap an overlong sentence on commas/spaces.
      if (current) {
        chunks.push(current);
        current = '';
      }
      let rest = sentence;
      while (rest.length > MAX_CHUNK_CHARS) {
        let cut = rest.lastIndexOf(',', MAX_CHUNK_CHARS);
        if (cut < 40) cut = rest.lastIndexOf(' ', MAX_CHUNK_CHARS);
        if (cut < 40) cut = MAX_CHUNK_CHARS;
        chunks.push(rest.slice(0, cut).trim());
        rest = rest.slice(cut).trim();
      }
      if (rest) current = rest;
    } else if ((current + ' ' + sentence).trim().length > MAX_CHUNK_CHARS) {
      chunks.push(current);
      current = sentence;
    } else {
      current = current ? `${current} ${sentence}` : sentence;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

/**
 * Speak a full script by queueing chunked utterances.
 * `onDone` fires once after the final chunk; `onError` on any failure.
 */
export function speakScript(
  script: string,
  rate: number,
  callbacks?: { onDone?: () => void; onError?: () => void }
): void {
  const chunks = chunkScript(script);
  chunks.forEach((chunk, i) => {
    const isLast = i === chunks.length - 1;
    Speech.speak(chunk, {
      rate,
      onDone: isLast ? callbacks?.onDone : undefined,
      onError: callbacks?.onError,
      onStopped: undefined,
    });
  });
}

export function stopSpeaking(): void {
  Speech.stop();
}
