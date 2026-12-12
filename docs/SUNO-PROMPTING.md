# Operation First Seed: Suno prompt research and design

Research date: December 11, 2026 (Pacific time). Source links below are Suno's own public documentation. This feature is a local, deterministic prompt compiler and exporter, not an official integration or autonomous music generator.

## Evidence and implementation decisions

| Documented capability | Implementation |
|---|---|
| [v6 FAQ](https://help.suno.com/en/articles/13924481): detailed musical instructions in Simple Mode, multiple kinds of input | Compile a complete natural-language request from source facts, intended use, genre, mood, instruments, groove, arrangement and production. |
| [v6 model variants](https://help.suno.com/en/articles/13924801): v6, v6-wild, v6-mini | User selects a suggested target model. No model is selected remotely. |
| [Audio uploads](https://help.suno.com/en/articles/6141569): Basic up to 60 seconds, paid plans up to eight minutes; [older audio upload guide](https://help.suno.com/en/articles/2477633) describes a six-second minimum and historical lower paid limits | Export WAV locally; warn under six seconds and over 60 seconds; respect existing 180-second PhiChord render cap. Older documents differ; account UI is authoritative. |
| [MIDI in Create](https://help.suno.com/en/articles/14594177): desktop web Simple Mode on Pro/Premier as of November 2026 | Offer MIDI instead of audio with a plan/platform notice. |
| [Creative sliders](https://help.suno.com/en/articles/6141377): audio influence with audio upload, plus style influence and weirdness in Custom Mode | Suggest editable values for three qualitative creative approaches. Exact percentages are design hypotheses, not official recommendations or verified model settings. |
| [Exclude](https://help.suno.com/en/articles/3161921): separate Custom Mode exclusion field | Separate exclusion text, and include it in the Simple Mode brief. |
| [Instrumental prompting](https://suno.com/tools/instrumental-generator): genre, mood, instruments, use; adjust one variable and compare | Nine original directions, editable fields, instrumental toggle, and two-take comparison worksheet. |
| [Extend](https://help.suno.com/en/articles/2409601): continue a section; [Cover](https://help.suno.com/en/articles/2872257): rework style while retaining melody | Three creative intentions describe desired behavior without claiming a tool will be invoked. In v6 Simple Mode Suno may select its workflow itself. |
| [Suno MCP](https://help.suno.com/en/articles/14551361): official connected capabilities | Investigated but not used. This release never sends data to Suno, uses credits, asks for credentials, or relies on unofficial API endpoints. |

## Prompt schema

1. Source facts derived from the export snapshot: tempo, selected key (not an analyzed or inferred key), meter, note plan, per-chord duration/inversion, actual event-bearing layers and musical duration.
2. Seed role: current mix, keys and pad, keys, bass, rhythm, arpeggio or melody.
3. Creative intention: preserve, reinterpret or explore.
4. Target genre and mood, named instruments, groove, section development, production, exclusion, instrumental preference.
5. Human-controlled model choice and suggested sliders with explicit uncertainty.

A long progression retains all chord entries in the JSON manifest and text file; the natural-language prompt summarizes at most 16 entries. Suno may ignore or change musical details; there is no claim that the prompt guarantees notes, tempo or key. No unsupported bracket-tag grammar or model-specific character limit is asserted. If a prompt exceeds the actual field limit, shorten the editable brief.

## Controlled experiment

Export a Nine Directions ZIP. It contains one seed file, its project snapshot, nine preset briefs and a CSV with two blank observations per direction. Keep the same exact seed, model, controls, account and workflow; vary the creative direction first, not the musical input. The nine directions vary multiple target-style characteristics together; this is a categorical comparison, not isolation of individual prompting variables. In a later controlled run, hold all fields fixed except one (e.g. mood, audio influence, or instrument). Rate motif retention, style match, arrangement and production 1–5; record notes and output URLs if desired. Two takes per direction are a starting sample, not evidence of statistical significance.

No Suno generation or subjective listening evaluation has been performed by the compiler. Users manually upload only seeds they own or have permission to use.

## Package layout

- WAV or MIDI: exact selected seed snapshot, including source choice and project settings.
- SUNO-PROMPT.txt: Simple prompt, Custom Styles, Exclude, suggested controls, source metadata and warnings.
- seed-manifest.json: machine-readable prompt and source metadata.
- seed-project.phichord.json: reloadable isolated project snapshot.
- START-HERE.txt: manual workflow.
- Nine Directions ZIP additionally includes nine prompt files and comparison-log.csv.

All export work remains local; project edits after clicking export do not change the in-flight package.
