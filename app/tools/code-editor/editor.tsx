import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform, Pressable } from 'react-native';
import { useLocalSearchParams, useNavigation, router } from 'expo-router';
import { WebView as WebViewImpl, WebViewMessageEvent } from 'react-native-webview';

// react-native-webview's prop intersection (IOS & Android & Windows) collapses
// to `never` for several props under TS strict, so we widen to ComponentType<any>.
const WebView = WebViewImpl as unknown as React.ComponentType<any>;
import { Snippet } from '../../../lib/types';
import { getSnippet, upsertSnippet } from '../../../lib/codeStorage';
import { editorHtml } from '../../../lib/codeEditorHtml';

export default function CodeEditorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();

  const webViewRef = useRef<any>(null);
  const [snippet, setSnippet] = useState<Snippet | null>(null);
  const [editorReady, setEditorReady] = useState(false);
  const docRef = useRef<string>('');
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    (async () => {
      if (!id) { router.back(); return; }
      const s = await getSnippet(id);
      if (!s) { router.back(); return; }
      setSnippet(s);
      docRef.current = s.content;
      navigation.setOptions({ title: s.name });
    })();
  }, [id]);

  // Push initial doc + language once the editor signals ready.
  useEffect(() => {
    if (editorReady && snippet) {
      sendToWebView({ type: 'setLanguage', language: snippet.language });
      sendToWebView({ type: 'setDoc', doc: snippet.content });
    }
  }, [editorReady, snippet?.id]);

  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      // Final flush on unmount.
      flushSave();
    };
  }, []);

  function sendToWebView(msg: object) {
    const json = JSON.stringify(msg).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    webViewRef.current?.injectJavaScript(`
      (function(){
        try {
          var msg = JSON.parse('${json}');
          window.dispatchEvent(new MessageEvent('message', { data: JSON.stringify(msg) }));
        } catch (e) {}
        true;
      })();
    `);
  }

  function scheduleSave() {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(flushSave, 600);
  }

  async function flushSave() {
    if (!snippet) return;
    const updated: Snippet = {
      ...snippet,
      content: docRef.current,
      updatedAt: new Date().toISOString(),
    };
    await upsertSnippet(updated);
  }

  function onMessage(e: WebViewMessageEvent) {
    try {
      const msg = JSON.parse(e.nativeEvent.data);
      if (msg.type === 'ready') {
        setEditorReady(true);
      } else if (msg.type === 'change') {
        docRef.current = msg.doc ?? '';
        scheduleSave();
      } else if (msg.type === 'error') {
        console.warn('Editor error:', msg.error);
      }
    } catch {}
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <WebView
        ref={webViewRef}
        originWhitelist={['*']}
        source={{ html: editorHtml }}
        onMessage={onMessage}
        javaScriptEnabled
        domStorageEnabled
        hideKeyboardAccessoryView
        keyboardDisplayRequiresUserAction={false}
        style={styles.webview}
        containerStyle={styles.webviewContainer}
        scrollEnabled={false}
        automaticallyAdjustContentInsets={false}
        startInLoadingState
        renderLoading={() => (
          <View style={styles.loading}>
            <ActivityIndicator color="#888" />
            <Text style={styles.loadingText}>Loading editor…</Text>
          </View>
        )}
      />
      {!editorReady && snippet === null && (
        <View style={styles.loading}>
          <ActivityIndicator color="#888" />
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1e1e1e' },
  webviewContainer: { flex: 1, backgroundColor: '#1e1e1e' },
  webview: { flex: 1, backgroundColor: '#1e1e1e' },
  loading: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#1e1e1e',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: { color: '#888', marginTop: 12, fontSize: 14 },
});
