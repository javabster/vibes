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
  lib/
    toolsRegistry.ts            Register tools here
    storage.ts                  AsyncStorage wrapper
    audio.ts                    Beep + haptics
    types.ts                    Shared types
    exerciseLibrary.ts          Exercise directory + sample workout
  assets/                       Icons, splash, beep.mp3
  docs/IPHONE_SIDELOAD.md       iPhone install guide
```

## Adding a new tool

Each tool is a self-contained screen registered in one place.

1. Create `app/tools/<my-tool>/index.tsx` exporting a React component.
2. Register it in `lib/toolsRegistry.ts`:
   ```ts
   { id: 'my-tool', name: 'My Tool', description: 'What it does', icon: '🔧', route: '/tools/my-tool' }
   ```
3. Restart Expo. It appears on the home screen automatically — no other wiring needed.

If your tool needs more than one screen, add them under the same folder and register the routes in `app/tools/_layout.tsx`.
