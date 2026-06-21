import { FeedItem, PodcastModel } from './types';

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';
const ANTHROPIC_VERSION = '2023-06-01';

// Cap combined newsletter text to bound cost (~15k tokens of input).
const MAX_INPUT_CHARS = 60_000;

const SYSTEM_PROMPT = [
  'You are a podcast scriptwriter for a single host.',
  'Turn the provided tech-newsletter items into one cohesive spoken-word script.',
  'Group related stories by theme, use a warm conversational tone, and add a short intro and outro.',
  'Output plain prose ONLY — no markdown, no headings, no bullet points, no URLs, no emoji.',
  'It will be read aloud by text-to-speech, so write the way someone would speak.',
].join(' ');

/** A safe-to-surface error — never carries the key, headers, or raw response. */
export class PodcastError extends Error {}

function buildUserMessage(items: FeedItem[]): string {
  let out = 'Here are the latest newsletter items to turn into a podcast:\n\n';
  for (const item of items) {
    const next = `## ${item.feedTitle} — ${item.title}\n${item.content}\n\n`;
    if (out.length + next.length > MAX_INPUT_CHARS) break;
    out += next;
  }
  return out;
}

/**
 * Generate a spoken-word podcast script from feed items via the Anthropic
 * Messages API. Uses the user's own key (passed in, never logged).
 */
export async function generatePodcastScript(
  items: FeedItem[],
  apiKey: string,
  model: PodcastModel
): Promise<string> {
  if (!apiKey) throw new PodcastError('No API key set. Add yours in Settings.');
  if (items.length === 0) throw new PodcastError('No newsletter items to summarize.');

  let res: Response;
  try {
    res = await fetch(ANTHROPIC_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': ANTHROPIC_VERSION,
      },
      body: JSON.stringify({
        model,
        max_tokens: 8000,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: buildUserMessage(items) }],
      }),
    });
  } catch {
    // Network-level failure — do not log the error (it can include the request).
    throw new PodcastError('Network error. Check your connection and try again.');
  }

  if (!res.ok) {
    // Log only the status code — never the body or headers (key safety).
    console.warn('Anthropic request failed with status', res.status);
    if (res.status === 401) throw new PodcastError('Invalid API key. Check it in Settings.');
    if (res.status === 429) throw new PodcastError('Rate limited. Wait a moment and try again.');
    if (res.status === 400) throw new PodcastError('Request rejected by the API (status 400).');
    throw new PodcastError(`API error (status ${res.status}).`);
  }

  const data = await res.json();
  if (data?.stop_reason === 'refusal') {
    throw new PodcastError('The model declined to generate this script.');
  }
  const text: string = (data?.content ?? [])
    .filter((b: any) => b?.type === 'text')
    .map((b: any) => b.text)
    .join('')
    .trim();
  if (!text) throw new PodcastError('The API returned an empty script.');
  return text;
}
