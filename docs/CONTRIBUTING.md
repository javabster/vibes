# Contributing & Development

Notes on the project layout and how to add a new tool.

## Development setup

See [Getting started](../README.md#getting-started) in the README to clone, install, and run the app. The project uses **npm** (`package-lock.json`) and TypeScript in strict mode — run `npx tsc --noEmit` to type-check.

## Project structure

```
vibes/
  app/                          Expo Router routes
    _layout.tsx                 Root stack + light/dark theming
    index.tsx                   Home screen (tools grid)
    tools/
      _layout.tsx               Tools stack
      interval-timer/
        index.tsx               Timer + workout list
        editor.tsx              Create / edit / delete a workout
        library.tsx             Exercise directory (form cues)
      code-editor/
        index.tsx               Snippet list + new-snippet modal
        editor.tsx              WebView host for the CodeMirror editor
  lib/
    toolsRegistry.ts            Register tools here
    storage.ts                  AsyncStorage wrapper (workouts)
    audio.ts                    Beep + haptics
    types.ts                    Shared types
    exerciseLibrary.ts          Exercise directory + sample workout
    codeStorage.ts              AsyncStorage wrapper (snippets) + language registry
    codeEditorHtml.ts           CodeMirror 6 HTML/importmap, loaded into the WebView
  assets/                       Icons, splash, beep.mp3
  docs/IPHONE_SIDELOAD.md       iPhone install guide
```

### Code editor notes

The editor is CodeMirror 6 served into a `react-native-webview` as an HTML string. Modules are pulled from esm.sh via a **static importmap** in `<head>` — this is required so every `@codemirror/*` bare specifier resolves to a single URL (i.e. one `@codemirror/state` instance, so `instanceof` checks across packages don't break). Each entry uses `?external=@codemirror/state,@codemirror/view,...` to keep the shared singletons bare while letting private deps (`@lezer/*`, `style-mod`, `@codemirror/lang-html`, etc.) get inlined per-package.

To add a new language:

1. Add the package to the importmap in `lib/codeEditorHtml.ts` with the same `?external=...` list as the other entries.
2. Import it in the script block and add it to the `languageExtensions` registry.
3. Add it to `LANGUAGES` in `lib/codeStorage.ts` with its file extensions, and to the `CodeLanguage` union in `lib/types.ts`.

TOML uses the community `lezer-toml` grammar (not `@codemirror/legacy-modes`) so it gets full semantic highlighting and folding.

## Adding a new tool

Each tool is a self-contained screen registered in one place.

1. Create `app/tools/<my-tool>/index.tsx` exporting a React component.
2. Register it in `lib/toolsRegistry.ts`:
   ```ts
   { id: 'my-tool', name: 'My Tool', description: 'What it does', icon: '🔧', route: '/tools/my-tool' }
   ```
3. Restart Expo. It appears on the home screen automatically — no other wiring needed.

If your tool needs more than one screen, add them under the same folder and register the routes in `app/tools/_layout.tsx`.
