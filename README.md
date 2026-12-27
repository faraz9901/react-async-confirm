# react-async-confirm

[![npm version](https://img.shields.io/npm/v/react-async-confirm)](https://www.npmjs.com/package/react-async-confirm)
[![license](https://img.shields.io/npm/l/react-async-confirm)](./LICENSE)

Promise-based confirmation dialogs for React — call `confirm()` and `await`
the user's choice, with no dialog state to manage in your components.

- **npm:** [react-async-confirm](https://www.npmjs.com/package/react-async-confirm)
- **Usage:** `npm install react-async-confirm`, wrap your app in
  `<ConfirmProvider>`, then `const result = await confirm({ title: "..." })`
  anywhere inside it.

> For full API documentation, see [`packages/react-async-confirm/README.md`](./packages/react-async-confirm/README.md).

## Project Structure

```
react-async-confirm/
├── packages/
│   └── react-async-confirm/      # The npm package
├── playground/              # Dev playground (Vite + React)
└── package.json             # Workspace root
```

This is an npm workspaces monorepo. The library lives in `packages/react-async-confirm` and the playground in `playground/`.

## Getting Started

```bash
# Install all dependencies (root + workspaces)
npm install
```

## Development

```bash
# Build the library, then start the playground
npm run dev
```

This builds `react-async-confirm` first, then launches the Vite dev server for the playground at `http://localhost:5173`.

### Run individually

```bash
# Build the library only
npm run build

# Run tests
npm run test

# Playground dev server (without rebuilding)
npm run dev --workspace=playground
```

## Testing

```bash
# From root
npm run test

# Or from the package directly
cd packages/react-async-confirm
npx vitest run
```

Tests use Vitest + React Testing Library.

## Playground

The playground (`playground/`) is a Vite + React app that imports `react-async-confirm` from the workspace. It has demo cards showing different confirm flows with toast notifications.

After building the library, run:

```bash
npm run dev --workspace=playground
```

## Scripts Reference

| Command | What it does |
|---|---|
| `npm install` | Install all workspace dependencies |
| `npm run build` | Build `react-async-confirm` to `dist/` |
| `npm run test` | Run test suite |
| `npm run dev` | Build library + start playground |
