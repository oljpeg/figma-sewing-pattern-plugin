# Sewing Pattern Plan — Figma plugin

A Figma plugin that turns a single garment reference image into an AI-assisted sewing-plan suggestion and inserts the result as editable canvas content. Suggestions are intentionally framed as estimates: a single photo cannot reliably reveal exact dimensions, hidden construction, or fit.

## Stack
- React + TypeScript + Vite plugin UI
- Figma Plugin API for editable board creation
- Vercel serverless endpoint with OpenAI vision
- Built-in demo response when `OPENAI_API_KEY` is not configured

## Local development

```bash
npm install
npm run build
```

In Figma, choose **Plugins → Development → Import plugin from manifest…** and select this repository's `manifest.json`. Build again after changes and run the imported plugin. The `npm run dev` browser preview is useful for UI work, but Figma canvas insertion requires the imported plugin runtime.

## Deploy to Vercel

Import this repository into Vercel and add `OPENAI_API_KEY` in **Project Settings → Environment Variables**. Optionally set `OPENAI_MODEL` (defaults to `gpt-4o-mini`). Redeploy after adding environment variables. The API key remains on the server and is never bundled into the plugin UI.

Without a key, the endpoint returns a labeled demo plan so the flow can be tested. For production distribution, configure a controlled backend and usage limits rather than exposing an unrestricted public analysis endpoint.

## Current limitations
- The generated board is editable text/layout, not a mathematically drafted or cut-ready pattern.
- Body measurements provide context but do not produce validated fit.
- The original uploaded photo is analyzed but not embedded into the canvas in this MVP.
- Image uploads are sent to the configured analysis endpoint when generation is requested.
