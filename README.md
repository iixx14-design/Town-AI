# Town AI Studio

A browser-based Roblox-style story and animation studio.

## Run locally
`npm install`, then configure `AI_API_KEY` and `AI_MODEL` in your server environment. Optionally set `AI_BASE_URL` for an OpenAI-compatible API endpoint. Run with `npm start` or use `npm run dev` for frontend-only development.

## AI integration
The browser calls the Town AI server at `/api/generate`. The server securely keeps the provider key out of the browser and requests structured episode data: recurring characters, scenes, dialogue, timed character actions, and camera shots. It accepts OpenAI-compatible chat-completions endpoints. Never put provider keys in frontend code or commit them to GitHub.

For a hosted deployment, use a Render Node web service with build command `npm install && npm run build`, start command `npm start`, and health check `/api/health`. Configure `AI_API_KEY` and `AI_MODEL` as private environment variables in Render. Optionally configure `AI_BASE_URL`. API access may have provider costs and age requirements; have a parent or project administrator manage any provider account and billing.

## Included
- AI-generated multi-scene episodes with structured animation beats
- Character-specific action cues, dialogue captions, and camera-shot planning
- Editable scene and animation timeline
- Procedural R6-inspired 3D town and characters
- Eight-second WebM preview capture

## Limitations
The AI generates a structured animation plan; the current Three.js renderer only interprets a subset of action types. This is not yet a full body-motion capture system or a complete episode video renderer. Export currently captures an eight-second WebM preview, not a full MP4 episode.
