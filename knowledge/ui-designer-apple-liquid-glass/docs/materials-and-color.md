# Materials, color and type
**Sources:** https://developer.apple.com/design/human-interface-guidelines/materials · https://developer.apple.com/design/human-interface-guidelines/color · https://developer.apple.com/design/human-interface-guidelines/typography · https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter

- **Materials:** translucent layers that blur what is behind them create depth for floating UI. On the web, use `backdrop-filter: blur() saturate()` with a semi-transparent background, plus the `-webkit-` prefix for Safari.
- **Color:** use system-like semantic colors for state (green for safe, red for alert, accent purple for actions) and adapt to dark mode with `prefers-color-scheme`.
- **Type:** the system font stack (`-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto`), with tight negative letter-spacing on large titles.
