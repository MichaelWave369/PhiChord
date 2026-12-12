# ΦChord — Harmonic Workstation

**R0.2 · Operation First Seed · PHI369 Labs**

An original, responsive, local-first React chord composition studio. No accounts, cloud inference, sample packs, or proprietary sound assets. Audio is synthesized using native Web Audio.

## Run
```sh
npm ci
npm run dev
```
Open the URL printed by Vite. Click Play or a chord to unlock browser audio. Space toggles transport when focus is outside a control.

## What works
- Editable progression of up to 64 chords; add, duplicate, reorder, delete, undo and five starting templates.
- 18 chord qualities, selectable duration and inversion, interactive three-octave piano and major/minor diatonic palette.
- Eight procedural genre patterns; keys, bass, pad, drums, arpeggio and chord-tone melody layers.
- Tempo, meter, octave-based voice leading, swing, deterministic humanization, track levels and mute, master volume, loop and playback position.
- Mirror, recursive expansion, alternating diatonic mutation and semitone transposition.
- Local autosave, validated JSON project import/export, Standard MIDI File export (separate channels), 16-bit stereo WAV mix export (up to three minutes).
- Installable-app manifest and offline app shell after first successful load on HTTPS or localhost.

Changes to musical settings stop playback so scheduled events never silently mix an old and new arrangement. Click Play to hear revisions. The genre patterns are original starting points, not faithful recreations of recordings or specific artists. Melody is a deterministic chord-tone pattern, not an AI-generated score.

## Suno Seed Foundry (R0.2)

The Seed Foundry compiles the actual composition into an editable musical brief. Choose one of nine target directions (including Cathedral Reverie and Neon Overdrive), a source isolation mode, WAV or MIDI, and a creative approach. Ready-to-paste Simple and Custom Styles/Exclude, suggested manual creative sliders, and a local ZIP bundle are generated without sending anything to Suno. The Nine Directions ZIP uses the same seed for nine target briefs and includes a blank comparison worksheet. No credentials, generation calls, credit spending or unofficial endpoint. See [prompt research and experimental protocol](docs/SUNO-PROMPTING.md).

## Project configuration
The versioned JSON format stores the entire progression, transport, scale, style and mixer. Imports are bounded and validated. Audio rendering and project data remain in the browser. MIDI uses 480 ticks per quarter note, General MIDI programs, percussion channel 10 and one type-0 track with channel events. WAV uses 44.1 kHz stereo PCM.

## Verification
```sh
npm test
npm run build
npx playwright-core install chromium
npm run smoke
```
Optionally set CHROMIUM_PATH to an installed Chromium executable. The browser smoke checks edits, transport, non-silent WAV and MIDI downloads, autosave and mobile overflow. Device-specific audio, hardware MIDI, recording, advanced voice leading, timeline drag/drop, and full DAW automation are future work.

## Deployment
Vite uses a relative base for static hosting. The GitHub Pages workflow deploys the production build after merging to main when the repository's Pages source is set to GitHub Actions (Settings → Pages). It can also be run manually. No secrets are needed. Local preview: npm run preview.

Licensed under the repository's existing MIT license.
