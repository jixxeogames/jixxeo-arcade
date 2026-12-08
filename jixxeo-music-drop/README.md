# Jixxeo Music Drop

Standalone installable PWA for saving audio files the user owns or is authorized to download.

## Features
- Fetches direct audio-file URLs only when the remote host permits browser CORS access.
- Local audio-file selection and drag/drop; files remain in the browser and are not uploaded.
- Audio preview and download link.
- Suno share URLs are recognized and routed to instructions for using Suno's official download controls. This app does not scrape Suno, bypass download limits, or extract protected streams.
- PWA manifest and service worker.

## Deploy
Cloudflare Pages project root: `/jixxeo-music-drop`
Build command: none
Output directory: `.`

Supported browser behavior depends on the source host's CORS and download headers.
