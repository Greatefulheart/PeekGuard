# PeekGuard state map
| State | What the user sees | Way out |
|---|---|---|
| Loading OpenCV | Pill "Loading OpenCV…" with spinner; buttons disabled | Automatic. After 90 s, a banner with Reload |
| Ready | Camera intro card; "Start guarding" enabled | Start, or Test with a photo |
| Asking for camera | Pill "Asking for the camera…" | Browser prompt |
| Camera denied | Card explaining how to allow it, plus a "Test with a photo" button | Photo mode |
| Guarding | Live mirrored video, face boxes, chip "1 face" (green) | Stop guarding |
| Peek detected | Blurred privacy curtain, alert sound, event saved | "I'm safe", or auto-lift when only you remain |
| Photo result | Blurred-face result plus verdict (green, red or neutral) | Choose another |
| Error | Banner with a plain reason and Reload | Reload or Reset app data |
