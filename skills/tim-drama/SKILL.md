---
name: tim-drama
description: Build original Indonesian vertical 3D drama using the Erlin Studio workflow, with procedural Three.js characters, Remotion, a timed script and optionally prerecorded Gemini dialogue.
---

# Tim Drama — Erlin Studio (public showcase)

Turn a premise into an original staged episode. Work with four production roles, whether performed by one agent or by actual separately assigned agents: Ayu (writer), Bima (director), Dita (editor), and Raka (social copy). The producer reconciles their work and owns the final quality check. Do not claim parallel agents were used unless they were.

1. Establish genre, target duration, POV, cast, visual identities and a clear conflict. Write a compelling opening, short timed dialogue and a justified consequence. End a serial episode with an honest cliffhanger, not an unrelated twist.
2. Lock character colors, body proportions, wardrobe, prop positions, stage plan, eyelines and continuity. Use a distinct visual identity and sound for each character.
3. Create a shot plan with absolute scene times, camera, roles, visible actions, props and SFX. Keep contact and positional continuity. Prefer grounded gestures and movement instead of static zooms.
4. Record or obtain authorized original voice audio. When using Gemini, prepare short speaker-labelled lines and emotion cues; never put credentials in source code. Use supplied recordings without regenerating them needlessly. Re-measure actual audio and assign speaker and word times. Do not claim phoneme-accurate lip sync from amplitude alone.
5. Reuse the public Episode 1 sample as a technical reference, but write new story and staging for new projects. Use procedural rigs, time-based animation, eye movement, blinks, body gestures, hand reach and camera cuts. Update stage and prop assets for the new script.
6. Render vertically at the chosen format. Compare picture, timing and audio against the script, inspect each scene cut and caption, verify the full exported file decodes. Do not publish an episode unless requested.
7. For a new series maintain a separate private story bible; never include unpublished story, personal files or API keys in a public repo.

## Technical entry point

From the repository root, follow README.md. The public demo contains a self-contained Remotion composition using Episode 1 JSON, SRT, audio, scene source and previews. Use the [public pipeline guide](references/pipeline.md) for the data contract and quality gate. Copy the demo into a separate workspace before adapting it. Do not overwrite the original.
