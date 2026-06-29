// Self-contained CodeMirror 6 editor served into a WebView.
// Modules are pulled from esm.sh so we don't have to bundle CM6 through Metro.
// Requires the device to have internet on first load; once cached the WebView
// will serve from disk on subsequent opens.
//
// We use a STATIC importmap in <head> (not injected from JS) so all @codemirror/*
// bare specifiers resolve to one URL each — required for shared singletons like
// @codemirror/state. The ?external=* on each entry tells esm.sh to keep imports
// as bare specifiers instead of inlining its own per-package copies.

export const editorHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
  <style>
    html, body {
      margin: 0;
      padding: 0;
      height: 100%;
      background: #1e1e1e;
      color: #fff;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, monospace;
      overscroll-behavior: none;
    }
    #editor { height: 100vh; width: 100vw; }
    .cm-editor { height: 100%; font-size: 17px; }
    .cm-scroller {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, monospace !important;
      line-height: 1.5;
    }
    .cm-gutters {
      background: #1e1e1e !important;
      border-right: 1px solid #2a2a2a !important;
    }
    .cm-activeLineGutter, .cm-activeLine {
      background: rgba(255,255,255,0.04) !important;
    }
    #loading {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #888;
      font-family: -apple-system, sans-serif;
      font-size: 14px;
      pointer-events: none;
    }
  </style>

  <script type="importmap">
  {
    "imports": {
      "@codemirror/state":              "https://esm.sh/@codemirror/state@6.4.1?external=@codemirror/state,@codemirror/view,@codemirror/language,@codemirror/commands,@codemirror/autocomplete,@codemirror/search,@codemirror/lint,@lezer/common,@lezer/highlight,@lezer/lr",
      "@codemirror/view":               "https://esm.sh/@codemirror/view@6.26.3?external=@codemirror/state,@codemirror/view,@codemirror/language,@codemirror/commands,@codemirror/autocomplete,@codemirror/search,@codemirror/lint,@lezer/common,@lezer/highlight,@lezer/lr",
      "@codemirror/language":           "https://esm.sh/@codemirror/language@6.10.1?external=@codemirror/state,@codemirror/view,@codemirror/language,@codemirror/commands,@codemirror/autocomplete,@codemirror/search,@codemirror/lint,@lezer/common,@lezer/highlight,@lezer/lr",
      "@codemirror/commands":           "https://esm.sh/@codemirror/commands@6.5.0?external=@codemirror/state,@codemirror/view,@codemirror/language,@codemirror/commands,@codemirror/autocomplete,@codemirror/search,@codemirror/lint,@lezer/common,@lezer/highlight,@lezer/lr",
      "@codemirror/autocomplete":       "https://esm.sh/@codemirror/autocomplete@6.16.0?external=@codemirror/state,@codemirror/view,@codemirror/language,@codemirror/commands,@codemirror/autocomplete,@codemirror/search,@codemirror/lint,@lezer/common,@lezer/highlight,@lezer/lr",
      "@codemirror/search":             "https://esm.sh/@codemirror/search@6.5.6?external=@codemirror/state,@codemirror/view,@codemirror/language,@codemirror/commands,@codemirror/autocomplete,@codemirror/search,@codemirror/lint,@lezer/common,@lezer/highlight,@lezer/lr",
      "@codemirror/lint":               "https://esm.sh/@codemirror/lint@6.5.0?external=@codemirror/state,@codemirror/view,@codemirror/language,@codemirror/commands,@codemirror/autocomplete,@codemirror/search,@codemirror/lint,@lezer/common,@lezer/highlight,@lezer/lr",
      "@codemirror/lang-python":        "https://esm.sh/@codemirror/lang-python@6.1.6?external=@codemirror/state,@codemirror/view,@codemirror/language,@codemirror/commands,@codemirror/autocomplete,@codemirror/search,@codemirror/lint,@lezer/common,@lezer/highlight,@lezer/lr",
      "@codemirror/lang-json":          "https://esm.sh/@codemirror/lang-json@6.0.1?external=@codemirror/state,@codemirror/view,@codemirror/language,@codemirror/commands,@codemirror/autocomplete,@codemirror/search,@codemirror/lint,@lezer/common,@lezer/highlight,@lezer/lr",
      "@codemirror/lang-yaml":          "https://esm.sh/@codemirror/lang-yaml@6.1.1?external=@codemirror/state,@codemirror/view,@codemirror/language,@codemirror/commands,@codemirror/autocomplete,@codemirror/search,@codemirror/lint,@lezer/common,@lezer/highlight,@lezer/lr",
      "@codemirror/lang-javascript":    "https://esm.sh/@codemirror/lang-javascript@6.2.2?external=@codemirror/state,@codemirror/view,@codemirror/language,@codemirror/commands,@codemirror/autocomplete,@codemirror/search,@codemirror/lint,@lezer/common,@lezer/highlight,@lezer/lr",
      "@codemirror/lang-markdown":      "https://esm.sh/@codemirror/lang-markdown@6.2.5?external=@codemirror/state,@codemirror/view,@codemirror/language,@codemirror/commands,@codemirror/autocomplete,@codemirror/search,@codemirror/lint,@lezer/common,@lezer/highlight,@lezer/lr",
      "lezer-toml":                     "https://esm.sh/lezer-toml@1.0.0?external=@lezer/common,@lezer/highlight,@lezer/lr",
      "@codemirror/theme-one-dark":     "https://esm.sh/@codemirror/theme-one-dark@6.1.2?external=@codemirror/state,@codemirror/view,@codemirror/language,@codemirror/commands,@codemirror/autocomplete,@codemirror/search,@codemirror/lint,@lezer/common,@lezer/highlight,@lezer/lr",
      "@lezer/common":                  "https://esm.sh/@lezer/common@1.2.1",
      "@lezer/highlight":               "https://esm.sh/@lezer/highlight@1.2.0?external=@lezer/common",
      "@lezer/lr":                      "https://esm.sh/@lezer/lr@1.4.1?external=@lezer/common,@lezer/highlight"
    }
  }
  </script>
</head>
<body>
  <div id="editor"></div>
  <div id="loading">Loading editor…</div>
  <script type="module">
    function rnPost(msg) {
      try { window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify(msg)); } catch (e) {}
    }

    try {
      const [
        { EditorState, Compartment },
        { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter, drawSelection },
        { defaultKeymap, history, historyKeymap, indentWithTab },
        { LRLanguage, LanguageSupport, syntaxHighlighting, defaultHighlightStyle, indentOnInput, bracketMatching, foldGutter, foldKeymap },
        { closeBrackets, closeBracketsKeymap, autocompletion, completionKeymap },
        { searchKeymap, highlightSelectionMatches },
        { python },
        { json },
        { yaml },
        { javascript },
        { markdown },
        { parser: tomlParser },
        { oneDark },
      ] = await Promise.all([
        import('@codemirror/state'),
        import('@codemirror/view'),
        import('@codemirror/commands'),
        import('@codemirror/language'),
        import('@codemirror/autocomplete'),
        import('@codemirror/search'),
        import('@codemirror/lang-python'),
        import('@codemirror/lang-json'),
        import('@codemirror/lang-yaml'),
        import('@codemirror/lang-javascript'),
        import('@codemirror/lang-markdown'),
        import('lezer-toml'),
        import('@codemirror/theme-one-dark'),
      ]);

      // Wrap the raw Lezer TOML parser into a CodeMirror language. The parser
      // already has styleTags attached, so syntaxHighlighting picks them up.
      const tomlLanguage = LRLanguage.define({
        parser: tomlParser,
        languageData: { commentTokens: { line: '#' } },
      });
      const toml = () => new LanguageSupport(tomlLanguage);

      const languageExtensions = {
        python:     () => python(),
        toml:       () => toml(),
        json:       () => json(),
        yaml:       () => yaml(),
        javascript: () => javascript({ jsx: true }),
        typescript: () => javascript({ jsx: true, typescript: true }),
        markdown:   () => markdown(),
      };

      function langExtFor(id) {
        const fn = languageExtensions[id] || languageExtensions.python;
        return fn();
      }

      const languageConf = new Compartment();

      const state = EditorState.create({
        doc: '',
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          foldGutter(),
          drawSelection(),
          history(),
          indentOnInput(),
          bracketMatching(),
          closeBrackets(),
          autocompletion(),
          highlightActiveLine(),
          highlightSelectionMatches(),
          syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
          languageConf.of(langExtFor('python')),
          oneDark,
          keymap.of([
            ...closeBracketsKeymap,
            ...defaultKeymap,
            ...searchKeymap,
            ...historyKeymap,
            ...foldKeymap,
            ...completionKeymap,
            indentWithTab,
          ]),
          EditorView.lineWrapping,
          EditorView.updateListener.of((v) => {
            if (v.docChanged) {
              rnPost({ type: 'change', doc: v.state.doc.toString() });
            }
          }),
        ],
      });

      const view = new EditorView({
        state,
        parent: document.getElementById('editor'),
      });

      document.getElementById('loading').remove();

      function handleMessage(raw) {
        try {
          const msg = typeof raw === 'string' ? JSON.parse(raw) : raw;
          if (!msg || !msg.type) return;
          if (msg.type === 'setDoc') {
            view.dispatch({
              changes: { from: 0, to: view.state.doc.length, insert: msg.doc || '' },
            });
          } else if (msg.type === 'setLanguage') {
            view.dispatch({
              effects: languageConf.reconfigure(langExtFor(msg.language)),
            });
          } else if (msg.type === 'focus') {
            view.focus();
          }
        } catch (e) {
          rnPost({ type: 'error', error: String(e) });
        }
      }

      // iOS WKWebView delivers postMessage on document, Android on window.
      window.addEventListener('message', (e) => handleMessage(e.data));
      document.addEventListener('message', (e) => handleMessage(e.data));

      rnPost({ type: 'ready' });
    } catch (e) {
      const el = document.getElementById('loading');
      if (el) el.textContent = 'Failed to load editor: ' + (e && e.message ? e.message : e);
      rnPost({ type: 'error', error: String(e) });
    }
  </script>
</body>
</html>`;
