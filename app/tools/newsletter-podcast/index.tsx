import React, { useState, useCallback } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, useColorScheme, Platform, Alert } from 'react-native';
import { Link, useFocusEffect } from 'expo-router';
import { Episode, PodcastSettings } from '../../../lib/types';
import { getEpisodes, getSettings, deleteEpisode } from '../../../lib/podcastStorage';
import { speakScript, stopSpeaking } from '../../../lib/tts';

export default function NewsletterPodcastHome() {
  const isDark = useColorScheme() === 'dark';
  const styles = makeStyles(isDark);

  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [settings, setSettings] = useState<PodcastSettings | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      load();
      return () => stopSpeaking();
    }, [])
  );

  async function load() {
    setEpisodes(await getEpisodes());
    setSettings(await getSettings());
  }

  function play(ep: Episode) {
    stopSpeaking();
    if (playingId === ep.id) {
      setPlayingId(null);
      return;
    }
    setPlayingId(ep.id);
    speakScript(ep.script, settings?.rate ?? 1.0, {
      onDone: () => setPlayingId(null),
      onError: () => setPlayingId(null),
    });
  }

  function remove(ep: Episode) {
    Alert.alert('Delete episode?', ep.title, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          if (playingId === ep.id) {
            stopSpeaking();
            setPlayingId(null);
          }
          await deleteEpisode(ep.id);
          load();
        },
      },
    ]);
  }

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.notice}>
          Newsletter Podcast is iPhone-only — it stores your API key in the device Keychain, which
          isn&apos;t available on web.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>Episodes</Text>
        <Link href={'/tools/newsletter-podcast/generate' as any} asChild>
          <Pressable style={styles.smallBtn}>
            <Text style={styles.smallBtnText}>+ New</Text>
          </Pressable>
        </Link>
      </View>

      <View style={styles.linkRow}>
        <Link href={'/tools/newsletter-podcast/feeds' as any} asChild>
          <Pressable>
            <Text style={styles.linkText}>Manage feeds →</Text>
          </Pressable>
        </Link>
        <Link href={'/tools/newsletter-podcast/settings' as any} asChild>
          <Pressable>
            <Text style={styles.linkText}>Settings →</Text>
          </Pressable>
        </Link>
      </View>

      {episodes.length === 0 && (
        <Text style={styles.empty}>
          No episodes yet. Tap “+ New” to build one from your newsletters.
        </Text>
      )}

      {episodes.map((ep) => (
        <View key={ep.id} style={styles.card}>
          <View style={{ flex: 1 }}>
            <Text style={styles.epTitle}>{ep.title}</Text>
            <Text style={styles.epMeta}>
              {new Date(ep.createdAt).toLocaleDateString()} • {ep.sourceTitles.length} item
              {ep.sourceTitles.length === 1 ? '' : 's'}
            </Text>
          </View>
          <Pressable style={styles.playBtn} onPress={() => play(ep)}>
            <Text style={styles.playText}>{playingId === ep.id ? '■ Stop' : '▶ Play'}</Text>
          </Pressable>
          <Pressable style={styles.delBtn} onPress={() => remove(ep)}>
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
    center: { alignItems: 'center', justifyContent: 'center', padding: 32 },
    notice: { color: isDark ? '#aaa' : '#555', textAlign: 'center', lineHeight: 22, fontSize: 15 },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    sectionTitle: { fontSize: 20, fontWeight: '700', color: isDark ? '#fff' : '#111' },
    smallBtn: { backgroundColor: '#0a84ff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
    smallBtnText: { color: '#fff', fontWeight: '600' },
    linkRow: { flexDirection: 'row', gap: 20, marginBottom: 16 },
    linkText: { color: '#0a84ff', fontWeight: '500' },
    empty: { color: isDark ? '#888' : '#777', marginTop: 24, textAlign: 'center', lineHeight: 22 },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: isDark ? '#1c1c1e' : '#fff',
      padding: 14,
      borderRadius: 12,
      marginBottom: 8,
    },
    epTitle: { fontSize: 16, fontWeight: '600', color: isDark ? '#fff' : '#111' },
    epMeta: { color: isDark ? '#aaa' : '#666', marginTop: 2, fontSize: 13 },
    playBtn: { backgroundColor: '#30d158', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18, marginLeft: 8 },
    playText: { color: '#fff', fontWeight: '700' },
    delBtn: { backgroundColor: '#ff3b30', width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  });
}
