# Changelog

## 0.4.0 — 2026-12-11

First version published on npm (`@openeugenia/graphic-charter`).

### Added

- `dist/openeugenia-components.css` (and `.min.css`): custom properties, components and utilities
  without the base reset and typography, for projects that bring their own base (Bootstrap, Quarto,
  Tailwind). Exported as `@openeugenia/graphic-charter/css/components`.
- Self-hosted Inter in `dist/fonts/inter/` (variable weight, Latin and Latin Extended, normal and
  italic), with its `@font-face` stylesheet. Exported as `@openeugenia/graphic-charter/fonts`.
- Quarto extension in `_extensions/openeugenia/`: the `openeugenia-html` format, with light and dark
  themes generated from the tokens, a single `$oe-brand` Sass variable for the brand colour, and the
  charter assets served from the site. Install with `quarto add openEugenia/Graphic-charter`.
- CI check that the generated extension is up to date, and a release workflow that publishes to npm
  when a GitHub Release is published.

### Changed

- Repository, homepage and documentation links now point to `openEugenia/Graphic-charter`.

## 0.3.0

Logo component, brand presets, poster and cover tools. Not published on npm.
