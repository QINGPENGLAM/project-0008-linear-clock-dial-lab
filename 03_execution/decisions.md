# Decisions

## DEC-0001 - Initialize with the Codex standard project scaffold

- Date: 2026-06-20
- Reason: start the project inside the standard governance flow from day one

## DEC-0002 - Treat this repo assessment as a new standard project

- Date: 2026-06-20
- Reason: the request combines repo assessment, local reproduction, prototype building, and durable findings that should live outside the temporary thread workspace

## DEC-0003 - Use the upstream repo as inspiration, not as the final surface

- Date: 2026-06-20
- Reason: `jm5k/jm5k.github.io` is easy to run and useful as a reference, but its closest feature (`task-planner-lc.html`) edits linear schedule zones rather than providing the requested circular drag dial and auto-generated daily review

## DEC-0004 - Build the first demo as a standalone static page

- Date: 2026-06-20
- Reason: a single static HTML/CSS/JS deliverable is the shortest truthful path for a 2-4 hour prototype, avoids framework churn for beginners, and matches the upstream repo’s zero-dependency spirit

## DEC-0005 - Add a clipboard fallback instead of assuming `navigator.clipboard`

- Date: 2026-06-20
- Reason: browser verification showed the primary clipboard API can fail in restricted contexts, so the demo now falls back to `document.execCommand("copy")` for broader compatibility

## DEC-0006 - Model schedules as editable per-day segment lists instead of fixed boundaries

- Date: 2026-06-20
- Reason: custom categories and day history are much easier to support when each day stores an ordered segment list with `label / type / color / duration`, while the dial boundaries are derived at render time

## DEC-0007 - Keep the first “LLM-style” upgrade local and zero-dependency

- Date: 2026-06-20
- Reason: the user asked for a better review style, but not specifically for an API-backed model integration; local multi-voice generation keeps the demo instantly runnable while leaving room for a real model later

## DEC-0008 - Treat dates as local calendar dates, not UTC ISO dates

- Date: 2026-06-20
- Reason: daily planners should respect the user’s local day boundary; `toISOString()` can silently shift “today” into tomorrow late in the evening

## DEC-0009 - Pivot from the planner metaphor to the actual end-of-day job

- Date: 2026-06-21
- Reason: direct user feedback showed the planner interaction felt technically interesting but practically low-value; the more useful product is an evening reflection journal that helps the user write and remember the day

## DEC-0010 - Make the journal fragment-first instead of demanding complete prose

- Date: 2026-06-21
- Reason: the user explicitly wants to answer a few simple prompts and let the tool do the writing, so the interface now accepts keywords, short notes, and rough fragments rather than requiring a full diary draft

## DEC-0011 - Keep the first journaling writer local before adding a real LLM

- Date: 2026-06-21
- Reason: a local writer keeps the app zero-dependency and immediately usable while validating the interaction model before spending time on model APIs or prompt plumbing

## DEC-0012 - Search journal history across both raw inputs and generated output

- Date: 2026-06-21
- Reason: when people try to find an old night, they may remember a task name, an emotion word, a fragment they typed, or a sentence the tool generated, so the search index should cover all of those cues instead of only one text field

## DEC-0013 - Use PWA as the first mobile distribution path

- Date: 2026-06-21
- Reason: this deliverable is already a zero-dependency static front-end app, so the shortest truthful path to “usable on a phone like an app” is an installable PWA with HTTPS hosting; a native wrapper can wait until there is a stronger need for app-store distribution or device-specific APIs

## DEC-0014 - Use Supabase plus whole-state snapshots for the first cloud sync layer

- Date: 2026-06-21
- Reason: the app is still a static front-end deliverable, so the lightest real cross-device sync path is a hosted auth/database service the browser can talk to directly; storing one state snapshot per user keeps the first version easy to reason about and easy to wire into PWA deployment
