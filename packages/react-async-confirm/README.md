# react-async-confirm

[![npm version](https://img.shields.io/npm/v/react-async-confirm)](https://www.npmjs.com/package/react-async-confirm)
[![license](https://img.shields.io/npm/l/react-async-confirm)](https://github.com/faraz9901/react-async-confirm/blob/main/LICENSE)

Promise-based confirmation dialogs for React. Call `confirm()` and `await` the
user's choice — no dialog state to manage in your components.

- **Promise API** — `await confirm(options)` resolves with a discriminated result
- **Cancel reasons** — know _how_ the user dismissed the dialog (button, Escape, outside click)
- **Stacked requests** — overlapping calls are handled by one dialog, latest first (LIFO)
- **Zero dependencies** beyond React, with bundled styles and TypeScript definitions

## Installation

```bash
npm install react-async-confirm
```

**Requirements:** React 18 or 19 (peer dependency). TypeScript definitions are
included; both ESM and CommonJS builds are published. No CSS file needs to be
imported — default styles are bundled automatically (see [Styling](#styling)).

## Quick Start

Wrap your app with `ConfirmProvider`, then use the `useConfirm` hook anywhere inside it.

```tsx
import { ConfirmProvider, useConfirm } from "react-async-confirm";

function App() {
    return (
        <ConfirmProvider>
            <MyComponent />
        </ConfirmProvider>
    );
}

function MyComponent() {
    const confirm = useConfirm();

    const handleDelete = async () => {
        const result = await confirm({
            title: "Delete item?",
            description: "This action cannot be undone.",
        });

        if (result.confirmed) {
            // user clicked Confirm
        } else {
            // user cancelled — result.cancelled is the reason
        }
    };

    return <button onClick={handleDelete}>Delete</button>;
}
```

## API

### `ConfirmProvider`

A React context provider that must wrap any component using `useConfirm`.
Render a single provider near the root of your app; using `useConfirm` outside
it throws an error. If the provider unmounts, every pending request settles as
cancelled with reason `"provider-unmounted"` (see [Result](#result)).

```tsx
<ConfirmProvider>{children}</ConfirmProvider>
```

### `useConfirm()`

Returns a `confirm` function. Must be used inside `<ConfirmProvider>`.

```ts
const confirm = useConfirm();
```

Calling `confirm(options?)` returns a `Promise<ConfirmResult>` that resolves when the user makes a choice.

### Provider Defaults

Set app-wide defaults once on the provider instead of repeating them on every
call — button labels, `classNames`, inline `styles`, and close behavior:

```tsx
<ConfirmProvider
    defaultOptions={{
        confirmText: "Yes, continue",
        cancelText: "Go back",
        closeOnEscape: false,
        styles: {
            dialog: { borderRadius: 16 },
            confirmButton: { backgroundColor: "#dc2626" },
        },
    }}
>
    <App />
</ConfirmProvider>
```

Per-call options override these defaults. Nested `classNames` and `styles`
objects merge per element, so a call can restyle the dialog without losing the
provider's button styles. Changing `defaultOptions` affects subsequent calls
only; a dialog that is already open keeps the options captured when it was shown.

## Options

| Property              | Type                | Default     | Description                                                                                 |
| --------------------- | ------------------- | ----------- | ------------------------------------------------------------------------------------------- |
| `title`               | `ReactNode`         | —           | Dialog title                                                                                |
| `description`         | `ReactNode`         | —           | Dialog body text                                                                            |
| `confirmText`         | `ReactNode`         | `"Confirm"` | Confirm button label                                                                        |
| `cancelText`          | `ReactNode`         | `"Cancel"`  | Cancel button label                                                                         |
| `closeOnEscape`       | `boolean`           | `true`      | Close dialog on Escape key                                                                  |
| `closeOnOutsideClick` | `boolean`           | `true`      | Close dialog when clicking outside                                                          |
| `classNames`          | `ConfirmClassNames` | —           | Replace default CSS class names (see warning under [Custom ClassNames](#custom-classnames)) |
| `styles`              | `ConfirmStyles`     | —           | Inline styles per element (`CSSProperties`)                                                 |

## Result

```ts
type ConfirmResult =
    { confirmed: true; cancelled: null } | { confirmed: false; cancelled: ConfirmCancelReason };

type ConfirmCancelReason = "cancel-button" | "outside-click" | "escape-key" | "provider-unmounted";
```

Narrow on `result.confirmed`: when it is `true`, `cancelled` is always `null`;
when it is `false`, `cancelled` tells you exactly how the dialog was dismissed.

| Case                | `confirmed` | `cancelled`            |
| ------------------- | ----------- | ---------------------- |
| User clicks Confirm | `true`      | `null`                 |
| User clicks Cancel  | `false`     | `"cancel-button"`      |
| User presses Escape | `false`     | `"escape-key"`         |
| User clicks outside | `false`     | `"outside-click"`      |
| Provider unmounts   | `false`     | `"provider-unmounted"` |

## Stacked Confirms (LIFO)

Only one dialog is ever rendered. If `confirm()` is called again while a dialog is
still open, the new request takes its place in the modal and the earlier one waits.
Requests are presented in **LIFO (last-in, first-out)** order: the most recently made
call is shown first, and each earlier request appears as the one before it resolves.

Each call is tracked independently, so no request is dropped or overwritten:
resolving the visible dialog settles its promise and reveals the next one.

```tsx
const first = confirm({ title: "Are you sure?", confirmText: "Continue" });
const second = confirm({ title: "This cannot be undone.", confirmText: "Proceed" });

// The second dialog is shown first (LIFO). Resolving it reveals the first,
// and each promise settles with its own result.
const secondResult = await second;
const firstResult = await first;
```

Notes:

- Actions such as Escape or an outside click affect only the currently visible
  request; pending requests stay untouched until they are presented.
- Calls made one at a time (`await confirm(...)` before the next) never stack —
  ordering only matters when multiple calls are outstanding at once.

## Custom ClassNames

Replace the default class names by passing a `classNames` object. All keys are optional.

> **Warning:** a custom class name _replaces_ the default `rc-*` class for that
> element — the two are not merged. That element therefore loses the bundled
> styles unless your class provides them (or you include the default, e.g.
> `classNames: { dialog: "rc-dialog my-theme" }`). If you only need to tweak a
> few properties, prefer the [`styles`](#styles) option instead: inline styles
> layer on top of the default classes and cannot conflict with them.

```tsx
const result = await confirm({
    title: "Are you sure?",
    classNames: {
        overlay: "my-overlay",
        dialog: "my-dialog",
        title: "my-title",
        description: "my-description",
        actions: "my-actions",
        confirmButton: "my-confirm-btn",
        cancelButton: "my-cancel-btn",
    },
});
```

### Default ClassNames

| Key             | Default             |
| --------------- | ------------------- |
| `overlay`       | `rc-overlay`        |
| `dialog`        | `rc-dialog`         |
| `title`         | `rc-title`          |
| `description`   | `rc-description`    |
| `actions`       | `rc-actions`        |
| `confirmButton` | `rc-confirm-button` |
| `cancelButton`  | `rc-cancel-button`  |

## Styles

Pass inline styles per element with the `styles` option. Inline styles layer on
top of the default classes, so you can restyle (colors, spacing, z-index, …)
without writing any CSS classes:

```tsx
const result = await confirm({
    title: "Are you sure?",
    styles: {
        dialog: { borderRadius: 16, padding: 32 },
        confirmButton: { backgroundColor: "#dc2626" },
    },
});
```

## Styling

No CSS import is required: default styles (classes prefixed with `rc-`) are
bundled and applied automatically when the package is imported. To customize
appearance, either pass your own class names via [`classNames`](#custom-classnames)
— note they replace the defaults — or layer inline styles via
[`styles`](#styles), which is recommended for small adjustments.

## TypeScript

Full type definitions are exported:

```ts
import type {
    ConfirmOptions,
    ConfirmClassNames,
    ConfirmStyles,
    ConfirmResult,
    ConfirmCancelReason,
} from "react-async-confirm";
```

## Changelog

See [CHANGELOG.md](https://github.com/faraz9901/react-async-confirm/blob/main/packages/react-async-confirm/CHANGELOG.md)
for release history.

## License

[MIT](https://github.com/faraz9901/react-async-confirm/blob/main/LICENSE)
