# Changelog

All notable changes to `react-async-confirm` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-12-27

### Added

- Stacked confirm requests: multiple outstanding `confirm()` calls are handled by a
  single dialog in LIFO (last-in, first-out) order. Each request is assigned a unique
  internal id and settles its own promise, so no caller is overwritten or left hanging.
- `styles` option (`ConfirmStyles`) for applying inline styles per element, without
  supplying custom class names.
- `defaultOptions` prop on `ConfirmProvider` for setting app-wide defaults
  (labels, styles, class names, close behavior) instead of repeating them per call.
- `"provider-unmounted"` cancel reason: when `ConfirmProvider` unmounts, every
  pending request settles as `{ confirmed: false, cancelled: "provider-unmounted" }`.

## [0.0.2]

### Added

- Promise-based confirmation dialogs via `ConfirmProvider` and `useConfirm`.
- Custom button labels, `closeOnEscape` / `closeOnOutsideClick` options, and
  per-element `classNames` overrides.
- Discriminated `ConfirmResult` type reporting why a dialog was cancelled.
- Bundled default styles (no CSS import required) and TypeScript definitions.
