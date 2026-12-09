# Nico — «E se diventassi il ragazzo più attraente della scuola… per 7 giorni?»

Toon25D / Remotion production (2-D hand-inked characters inside real 3-D Italian sets) built on
[`toon25d-remotion-style`](https://github.com/gdboy8777-source/toon25d-remotion-style) v15, `channel: italiano`, 30 fps, 1920×1080.

* `src/nico/` — new sets (aula, corridoio, ingresso, cameraNico, bagnoNico, bagnoMatteo, casaMatteo), cast looks, phone/UI inserts, beat compiler, episode component
* `storyboard/nico-shots.mjs` — the 67-shot storyboard mapped onto the 274 narration phrases (set / framing / acting / UI per beat)
* `timing/nico-phrases.json` — phrase timing **measured on the real narration** (`scripts/align_narration.py`)
* `episodes/nico.json` — generated storyboard (`node scripts/build-nico-storyboard.mjs`), gated by `node scripts/nico-qa.mjs`
* `.github/workflows/nico.yml` — gates → QA stills + palette gate → chunked render → deterministic audio mix → mux → MP4 QA

The narration WAV is **not** in git. Workflows download it from the owner's Drive file id (Actions secret `NARRATION_DRIVE_ID`) and verify `timing/narration.sha256`.
Run: *Actions → Nico — Toon25D production → Run workflow* (`mode=qa` for stills, `mode=full` for the film).
