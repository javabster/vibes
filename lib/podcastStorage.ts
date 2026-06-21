import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { Feed, Episode, PodcastSettings } from './types';

const FEEDS_KEY = 'vibes_feeds_v1';
const EPISODES_KEY = 'vibes_episodes_v1';
const SETTINGS_KEY = 'vibes_podcast_settings_v1';
const API_KEY_NAME = 'vibes_anthropic_api_key';

const DEFAULT_SETTINGS: PodcastSettings = { model: 'claude-opus-4-8', rate: 0.9 };

// --- Feeds ---

export async function getFeeds(): Promise<Feed[]> {
  try {
    const json = await AsyncStorage.getItem(FEEDS_KEY);
    return json ? (JSON.parse(json) as Feed[]) : [];
  } catch (e) {
    console.error('Failed to load feeds', e);
    return [];
  }
}

async function saveFeeds(feeds: Feed[]): Promise<void> {
  await AsyncStorage.setItem(FEEDS_KEY, JSON.stringify(feeds));
}

export async function upsertFeed(feed: Feed): Promise<void> {
  const feeds = await getFeeds();
  const idx = feeds.findIndex(f => f.id === feed.id);
  if (idx >= 0) feeds[idx] = feed;
  else feeds.push(feed);
  await saveFeeds(feeds);
}

export async function deleteFeed(id: string): Promise<void> {
  const feeds = await getFeeds();
  await saveFeeds(feeds.filter(f => f.id !== id));
}

// --- Episodes ---

export async function getEpisodes(): Promise<Episode[]> {
  try {
    const json = await AsyncStorage.getItem(EPISODES_KEY);
    return json ? (JSON.parse(json) as Episode[]) : [];
  } catch (e) {
    console.error('Failed to load episodes', e);
    return [];
  }
}

async function saveEpisodes(episodes: Episode[]): Promise<void> {
  await AsyncStorage.setItem(EPISODES_KEY, JSON.stringify(episodes));
}

export async function upsertEpisode(episode: Episode): Promise<void> {
  const episodes = await getEpisodes();
  const idx = episodes.findIndex(e => e.id === episode.id);
  if (idx >= 0) episodes[idx] = episode;
  else episodes.unshift(episode); // newest first
  await saveEpisodes(episodes);
}

export async function deleteEpisode(id: string): Promise<void> {
  const episodes = await getEpisodes();
  await saveEpisodes(episodes.filter(e => e.id !== id));
}

// --- Settings ---

export async function getSettings(): Promise<PodcastSettings> {
  try {
    const json = await AsyncStorage.getItem(SETTINGS_KEY);
    return json ? { ...DEFAULT_SETTINGS, ...JSON.parse(json) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: PodcastSettings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

// --- Seen item IDs (persisted dedupe across refreshes) ---

const SEEN_KEY = 'vibes_podcast_seen_v1';

export async function getSeenIds(): Promise<string[]> {
  try {
    const json = await AsyncStorage.getItem(SEEN_KEY);
    return json ? (JSON.parse(json) as string[]) : [];
  } catch {
    return [];
  }
}

export async function addSeenIds(ids: string[]): Promise<void> {
  const merged = Array.from(new Set([...(await getSeenIds()), ...ids])).slice(-1000);
  await AsyncStorage.setItem(SEEN_KEY, JSON.stringify(merged));
}

// --- API key (Keychain via SecureStore; never AsyncStorage) ---

export async function getApiKey(): Promise<string | null> {
  if (Platform.OS === 'web') return null; // SecureStore is native-only
  try {
    return await SecureStore.getItemAsync(API_KEY_NAME);
  } catch {
    return null;
  }
}

export async function setApiKey(key: string): Promise<void> {
  if (Platform.OS === 'web') return;
  await SecureStore.setItemAsync(API_KEY_NAME, key);
}

export async function clearApiKey(): Promise<void> {
  if (Platform.OS === 'web') return;
  await SecureStore.deleteItemAsync(API_KEY_NAME);
}
