# Town AI Studio — v0.1.0

A browser-based Roblox-style short-video story studio prototype.

## Deploy
This project is a Vite + React static site. Build with `npm install && npm run build`; publish the `dist` directory.

## Run locally
`npm install` then `npm run dev`.

## Included
- Episode idea input and local starter-story generation
- Editable scene titles, locations, narration, dialogue and visual actions
- Procedural Three.js block-style town and character preview
- Eight-second WebM capture of the live preview

## Current limitations
This is an early prototype, not a finished AI video generator. Story generation is a local rules-based starter engine, not a connected language model. There is no voice synthesis or full scripted animation yet. Export records an eight-second WebM preview, not a full MP4 episode. No API keys are collected or stored.

## Next milestones
1. Secure server-side AI provider integration.
2. Character library, outfits and reusable animation clips.
3. Timeline and scripted scene playback.
4. Narration, text-to-speech and subtitles.
5. Full episode rendering and MP4 export.
6. Project persistence.
