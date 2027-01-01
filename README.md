# Erlin Studio | 3D Animation Pipeline

**A practical AI-assisted 3D storytelling showcase — Codex + Three.js + Remotion + Gemini voice.**

This project demonstrates how Erlin Studio creates vertical Indonesian drama from a written script, procedural 3D characters, recorded voices, precise scene timing and animated subtitles. The public example is Episode 1 of the fictional series **Rumah yang Salah Pemilik**. Later episodes and private production materials are intentionally not included.

<table><tr><td><img src="docs/preview/ep01-5s.jpg" width="220" alt="Episode 1 opening scene"></td><td><img src="docs/preview/ep01-46s.jpg" width="220" alt="Episode 1 family scene"></td><td><img src="docs/preview/ep01-85s.jpg" width="220" alt="Episode 1 character and subtitle"></td></tr></table>

<img src="docs/preview/ep01-motion.gif" width="270" alt="Seven-second motion preview from Episode 1">

*Short silent preview from the original Episode 1 render.*

## What this demonstrates

- **Creative production skill** — [Tim Drama workflow](skills/tim-drama/SKILL.md): brief → script → directing → voice recording → staging → editing → QC.
- **Procedural character modeling and rigs** — reusable Three.js geometry, joint-based animation, facial expressions, blinking, eye direction and body proportion C.
- **Cinematic scene blocking** — stable cameras, expressions, prop interactions, hand reach, rain and indoor lighting.
- **Audio-driven performance** — Gemini-produced Episode 1 dialogue and existing sound design; per-speaker mouth movement driven by the recorded amplitude envelope. This is not phoneme-level lip sync.
- **Timing and captions** — a JSON timeline with word timestamps, plus editable SRT and a word-highlighted subtitle overlay.
- **Render pipeline** — deterministic frame-based playback in Remotion, with an optional Chrome WebCodecs + FFmpeg path.

## Run the Episode 1 demo

Requires Node.js (current supported LTS), npm, and a WebGL2-capable browser. The optional fast encoding path also requires Chrome and FFmpeg on PATH.

```bash
npm install
npm start
```

Choose composition **Rumah-01**. To render a 720 × 1280, 30 fps MP4:

```bash
npm run render -- Rumah-01 out/Rumah-Ep01.mp4
```

Optional direct render:

```bash
npm run batch -- --ep=1
```

The demo includes the prerecorded Episode 1 audio and does not require a Gemini API key, paid model call, or external voice service to play it. If replacing the voice track, recalculate line, word, scene and audio-envelope timing together.

## Repository map

| Path | Purpose |
| --- | --- |
| `skills/tim-drama/` | Reusable public production skill and workflow |
| `rumah/cast.js`, `bentuk.js` | Character geometry and proportions |
| `rumah/rooms.js`, `props.js`, `kit.js` | Procedural stages and props |
| `rumah/start.js`, `film.js` | Episode 1 choreography, camera and frame renderer |
| `rumah/overlay.js` | Word-highlighted subtitle and title layer |
| `rumah/data/Ep01.json`, `Ep01.srt` | Episode 1 timeline and editable subtitles |
| `public/rumah/Ep01.mp3` | Episode 1 prerecorded dialogue/audio |
| `docs/preview/` | Selected Episode 1 render stills |

## Demo validation

The public subset was bundled successfully, and Remotion registered exactly one composition: Rumah-01 (3,808 frames, 720 × 1280 at 30 fps). Stills rendered successfully at 5, 46, 85, 121 and 126 seconds. The provided preview images and GIF come from the original Episode 1 production.

## About the work

A portfolio experiment in producing original animated drama with software-assisted storytelling. The code and fictional sample are presented for review. The series, characters, recordings, story and artwork are not offered under an open-source or commercial-use license; no additional reuse license is granted. Third-party dependencies retain their respective licenses; check Remotion's licensing terms for your intended use. No third-party game assets or logos are intentionally included.

**Erlin Studio · Original fictional story · AI-assisted animation**
