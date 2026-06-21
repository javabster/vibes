import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  useColorScheme,
  Platform,
  Alert,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Feed, FeedItem, PodcastSettings, Episode } from '../../../lib/types';
import {
  getFeeds,
  getSettings,
  getApiKey,
  upsertEpisode,
  getSeenIds,
  addSeenIds,
} from '../../../lib/podcastStorage';
import { fetchNewItems, generateId } from '../../../lib/feeds';
import { generatePodcastScript, PodcastError } from '../../../lib/newsletterClaude';

export default function GenerateEpisode() {
  const isDark = useColorScheme() === 'dark';
  const styles = makeStyles(isDark);
  const router = useRouter();

  const [feeds, setFeeds] = useState<Feed[]>([]);
  const [items, setItems] = useState<FeedItem[]>([]);
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<{ feedTitle: string; message: string }[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [settings, setSettings] = useState<PodcastSettings | null>(null);
  const [hasKey, setHasKey] = useState(false);

  useFocusEffect(
    useCallback(() => {
      init();
    }, [])
  );

  async function init() {
    const fs = await getFeeds();
    setFeeds(fs);
    setSettings(await getSettings());
    setHasKey(!!(await getApiKey()));
    if (fs.length) refresh(fs);
  }

  async function refresh(fs: Feed[] = feeds) {
    setRefreshing(true);
    try {
      const seen = new Set(await getSeenIds());
      const res = await fetchNewItems(fs, seen);
      setItems(res.items);
      setErrors(res.errors);
      setSelected(Object.fromEntries(res.items.map((i) => [i.id, true])));
    } finally {
      setRefreshing(false);
    }
  }

  const selectedItems = () => items.filter((i) => selected[i.id]);

  async function generate() {
    const chosen = selectedItems();
    if (chosen.length === 0) {
      Alert.alert('Select at least one item to include.');
      return;
    }
    if (!hasKey) {
      Alert.alert('No API key', 'Add your Anthropic API key in Settings first.');
      return;
    }
    setGenerating(true);
    try {
      const key = await getApiKey();
      const script = await generatePodcastScript(
        chosen,
        key as string,
        settings?.model ?? 'claude-opus-4-8'
      );
      const episode: Episode = {
        id: generateId(),
        title: `Tech roundup — ${new Date().toLocaleDateString()}`,
        script,
        sourceTitles: chosen.map((c) => `${c.feedTitle}: ${c.title}`),
        createdAt: new Date().toISOString(),
      };
      await upsertEpisode(episode);
      await addSeenIds(chosen.map((c) => c.id));
      router.back();
    } catch (e) {
      Alert.alert(
        'Could not generate',
        e instanceof PodcastError ? e.message : 'Something went wrong. Please try again.'
      );
    } finally {
      setGenerating(false);
    }
  }

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.notice}>Newsletter Podcast is iPhone-only.</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: 16 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => refresh()} />}
    >
      {feeds.length === 0 && (
        <Text style={styles.empty}>
          No feeds yet. Add newsletters under Manage feeds, then pull down to refresh.
        </Text>
      )}

      {!hasKey && feeds.length > 0 && (
        <Text style={styles.warn}>No API key set — add one in Settings to generate.</Text>
      )}

      {errors.map((e, i) => (
        <Text key={i} style={styles.err}>
          ⚠ {e.feedTitle}: {e.message}
        </Text>
      ))}

      {feeds.length > 0 && items.length === 0 && !refreshing && (
        <Text style={styles.empty}>No new items. Pull down to refresh.</Text>
      )}

      {items.map((it) => (
        <Pressable
          key={it.id}
          style={styles.card}
          onPress={() => setSelected((s) => ({ ...s, [it.id]: !s[it.id] }))}
        >
          <Text style={styles.check}>{selected[it.id] ? '☑' : '☐'}</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.itemTitle}>{it.title || '(untitled)'}</Text>
            <Text style={styles.itemMeta}>{it.feedTitle}</Text>
          </View>
        </Pressable>
      ))}

      {items.length > 0 && (
        <Pressable
          style={[styles.genBtn, generating && { opacity: 0.6 }]}
          onPress={generate}
          disabled={generating}
        >
          {generating ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.genText}>Generate episode ({selectedItems().length})</Text>
          )}
        </Pressable>
      )}
    </ScrollView>
  );
}

function makeStyles(isDark: boolean) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: isDark ? '#000' : '#f5f5f5' },
    center: { alignItems: 'center', justifyContent: 'center', padding: 32 },
    notice: { color: isDark ? '#aaa' : '#555', textAlign: 'center', lineHeight: 22, fontSize: 15 },
    empty: { color: isDark ? '#888' : '#777', marginTop: 24, textAlign: 'center', lineHeight: 22 },
    warn: { color: '#ff9f0a', marginBottom: 12, fontWeight: '500' },
    err: { color: '#ff3b30', marginBottom: 6, fontSize: 13 },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: isDark ? '#1c1c1e' : '#fff',
      padding: 14,
      borderRadius: 12,
      marginBottom: 8,
    },
    check: { fontSize: 20, marginRight: 12, color: '#0a84ff' },
    itemTitle: { fontSize: 15, fontWeight: '600', color: isDark ? '#fff' : '#111' },
    itemMeta: { color: isDark ? '#aaa' : '#666', marginTop: 2, fontSize: 13 },
    genBtn: {
      backgroundColor: '#0a84ff',
      padding: 16,
      borderRadius: 12,
      alignItems: 'center',
      marginTop: 8,
      marginBottom: 24,
    },
    genText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  });
}
