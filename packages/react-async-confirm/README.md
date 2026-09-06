# react-async-confirm

Promise-based confirmation dialogs for React.

## Installation

```bash
npm install react-async-confirm
```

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

```tsx
<ConfirmProvider>
  {children}
</ConfirmProvider>
```

### `useConfirm()`

Returns a `confirm` function. Must be used inside `<ConfirmProvider>`.

```ts
const confirm = useConfirm();
```

Calling `confirm(options?)` returns a `Promise<ConfirmResult>` that resolves when the user makes a choice.

## Options

| Property | Type | Default | Description |
|---|---|---|---|
| `title` | `ReactNode` | — | Dialog title |
| `description` | `ReactNode` | — | Dialog body text |
| `confirmText` | `ReactNode` | `"Confirm"` | Confirm button label |
| `cancelText` | `ReactNode` | `"Cancel"` | Cancel button label |
| `closeOnEscape` | `boolean` | `true` | Close dialog on Escape key |
| `closeOnOutsideClick` | `boolean` | `true` | Close dialog when clicking outside |
| `classNames` | `ConfirmClassNames` | — | Override default CSS class names |

## Result

```ts
type ConfirmResult =
  | { confirmed: true; cancelled: null }
  | { confirmed: false; cancelled: ConfirmCancelReason };

type ConfirmCancelReason = "cancel-button" | "outside-click" | "escape-key";
```

| Case | `confirmed` | `cancelled` |
|---|---|---|
| User clicks Confirm | `true` | `null` |
| User clicks Cancel | `false` | `"cancel-button"` |
| User presses Escape | `false` | `"escape-key"` |
| User clicks outside | `false` | `"outside-click"` |

## Custom ClassNames

Override the default class names by passing a `classNames` object. All keys are optional.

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

| Key | Default |
|---|---|
| `overlay` | `rc-overlay` |
| `dialog` | `rc-dialog` |
| `title` | `rc-title` |
| `description` | `rc-description` |
| `actions` | `rc-actions` |
| `confirmButton` | `rc-confirm-button` |
| `cancelButton` | `rc-cancel-button` |

## Styling

The package ships with default styles prefixed with `rc-`. Import them automatically when using the provider:

```css
/* Default styles are included — just use the rc-* classes or override with classNames */
.rc-overlay { /* ... */ }
.rc-dialog { /* ... */ }
.rc-title { /* ... */ }
.rc-description { /* ... */ }
.rc-actions { /* ... */ }
.rc-confirm-button { /* ... */ }
.rc-cancel-button { /* ... */ }
```

## TypeScript

Full type definitions are exported:

```ts
import type {
  ConfirmOptions,
  ConfirmClassNames,
  ConfirmResult,
  ConfirmCancelReason,
} from "react-async-confirm";
```

## License

MIT
