import React, { useState, useCallback } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView, useColorScheme } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Feed } from '../../../lib/types';
import { getFeeds, upsertFeed, deleteFeed } from '../../../lib/podcastStorage';
import { generateId } from '../../../lib/feeds';

export default function ManageFeeds() {
  const isDark = useColorScheme() === 'dark';
  const styles = makeStyles(isDark);

  const [feeds, setFeeds] = useState<Feed[]>([]);
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  async function load() {
    setFeeds(await getFeeds());
  }

  async function add() {
    const trimmed = url.trim();
    if (!trimmed) return;
    await upsertFeed({
      id: generateId(),
      title: (title.trim() || trimmed).trim(),
      url: trimmed,
      lastFetchedAt: null,
    });
    setUrl('');
    setTitle('');
    load();
  }

  async function remove(id: string) {
    await deleteFeed(id);
    load();
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.label}>Feed name (optional)</Text>
      <TextInput
        style={styles.input}
        value={title}
        onChangeText={setTitle}
        placeholder="e.g. PyCoders Weekly"
        placeholderTextColor="#888"
      />
      <Text style={styles.label}>RSS / Atom feed URL</Text>
      <TextInput
        style={styles.input}
        value={url}
        onChangeText={setUrl}
        placeholder="https://…/feed.xml"
        placeholderTextColor="#888"
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
      />
      <Pressable style={styles.addBtn} onPress={add}>
        <Text style={styles.addText}>+ Add feed</Text>
      </Pressable>

      <Text style={styles.help}>
        Newsletters with their own RSS: paste the feed URL. Email-only ones (PyCoders, JavaScript
        Weekly): use a free email→RSS gateway like Kill the Newsletter! to get a feed URL, then
        subscribe the newsletter to the address it gives you — once. New issues then appear here
        automatically.
      </Text>

      <Text style={[styles.label, { marginTop: 20 }]}>Your feeds</Text>
      {feeds.length === 0 && <Text style={styles.empty}>No feeds yet.</Text>}
      {feeds.map((f) => (
        <View key={f.id} style={styles.feedRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.feedTitle}>{f.title}</Text>
            <Text style={styles.feedUrl} numberOfLines={1}>
              {f.url}
            </Text>
          </View>
          <Pressable style={styles.delBtn} onPress={() => remove(f.id)}>
            <Text style={{ color: '#fff' }}>✕</Text>
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}

function makeStyles(isDark: boolean) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: isDark ? '#000' : '#f5f5f5' },
    label: { color: isDark ? '#aaa' : '#555', fontSize: 13, fontWeight: '600', marginBottom: 6 },
    input: {
      backgroundColor: isDark ? '#1c1c1e' : '#fff',
      color: isDark ? '#fff' : '#000',
      padding: 12,
      borderRadius: 10,
      marginBottom: 12,
      fontSize: 16,
    },
    addBtn: { backgroundColor: '#0a84ff', padding: 14, borderRadius: 10, alignItems: 'center' },
    addText: { color: '#fff', fontWeight: '700' },
    help: { color: isDark ? '#888' : '#777', fontSize: 13, lineHeight: 19, marginTop: 14 },
    empty: { color: isDark ? '#888' : '#777', marginTop: 4 },
    feedRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: isDark ? '#1c1c1e' : '#fff',
      padding: 14,
      borderRadius: 12,
      marginBottom: 8,
    },
    feedTitle: { fontSize: 15, fontWeight: '600', color: isDark ? '#fff' : '#111' },
    feedUrl: { color: isDark ? '#aaa' : '#666', marginTop: 2, fontSize: 12 },
    delBtn: { backgroundColor: '#ff3b30', width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  });
}
