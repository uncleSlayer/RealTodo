# RealTodo

Expo + expo-router app. Managed with **pnpm** — do not use `npm` or `npx`.

## Setup

```bash
pnpm install
```

## Start the app

```bash
pnpm start
```

Then press `i` (iOS), `a` (Android), or `w` (web) in the Expo CLI prompt — or scan the QR with Expo Go.

If you hit cache/bundler weirdness, reset Metro:

```bash
pnpm start:clean
```

Direct shortcuts:

```bash
pnpm ios
pnpm android
pnpm web
```

## Lint

```bash
pnpm lint
```

## Project layout

- `app/` — file-based routes (expo-router)
- `components/` — shared UI
- `constants/theme.ts` — colors
- `hooks/` — color scheme + theme hooks

## Why not `npx expo start`?

`npx` may resolve a different `expo` than the one in `node_modules` (especially with pnpm's strict module layout), which causes the errors you've been seeing. `pnpm start` always runs the local CLI from `node_modules/.bin/expo`.
