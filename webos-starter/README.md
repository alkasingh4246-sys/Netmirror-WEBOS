# NetMirror-style webOS starter

TV-first HTML/JavaScript interface with Home, Movies, Series, My List, search, details, remote navigation, and an HTML5 playback integration point.

## Important
This starter contains demo entries only. It does not include NetMirror's private backend, movie files, credentials, or streaming URLs. APK route strings alone do not identify a working API host or grant access to a catalogue. Connect only media services and content you own or are authorized to use.

## Configure an authorized API
Edit `js/config.js`, set `apiBaseUrl` and `useDemoData: false`.

Expected API:
- `GET /catalog?type=all|movie|series` -> array of item objects
- `GET /search?q=...` -> array of item objects
- `GET /items/{id}/play` -> `{ "url": "https://...", "mimeType": "video/mp4" }`

The returned stream must be directly playable by the target webOS TV and permitted for your app's use.

## Package
On a supported Windows, macOS, or Linux environment with LG webOS TV CLI installed, run `ares-package .` from this directory. Android Termux is not a supported host for the CLI.
