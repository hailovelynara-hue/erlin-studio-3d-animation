# Production pipeline

## Authority and inputs

Use the user's authorized premise, script and recorded audio. Keep one canonical script and change only affected scenes during revisions. Record a separate continuity note for private serials.

## Timeline data

Episode JSON in `rumah/data/Ep01.json` demonstrates the exact format.

- `ep`, `title`, `after`: episode identity and closing caption.
- `cues`: absolute scene boundaries in seconds, in ascending order.
- `lines`: dialogue/narration with speaker, role, mode, end time and timed words.
- `volume`: an audio envelope sampled at 50 Hz, used for visible speaking characters.
- `close`, `seconds`, `audioSeconds`, `frames`: synchronized end-card, audio and render lengths.

Subtitle SRT is a separate editable artifact. The canvas overlay uses the timed words in JSON. Maintain both when modifying dialogue.

## Animation and rendering

Stage source specifies absolute time and shot cues. `film.js` maps the current frame to character motion and camera; `cast.js` and `bentuk.js` define procedural geometry and rig proportions. `rooms.js` and `props.js` create procedural environments. The renderer uses the single frame number as a deterministic input, so seeking and rendering should agree.

For new audio, measure duration and word timing first; retime cues, mouth envelope, captions, and boundaries. Do not slide subtitles independently of the audio. Test the opening, close-up, prop handling and closing card before rendering the complete video.

## QA checklist

- Correct unique speaker and continuity of clothing, props, and screen direction.
- Reactions, eye movement, poses and hand contact at visible events.
- Captions readable in a 9:16 frame with no overlap or premature text.
- Original audio preserved; no unrequested music or voice generation.
- Video dimensions, frame rate, duration, audio stream, and full decode checked.
- Public portfolio only includes authorized sample materials, not unpublished episodes or credentials.
