# Worklog

## 2026-06-20

- Project scaffold created
- Read Codex root governance docs and created `project-0008-linear-clock-dial-lab`.
- Cloned `https://github.com/jm5k/jm5k.github.io` into `work/upstream-jm5k` for a real repo health check.
- Confirmed the upstream repo is a zero-dependency static tool suite built from standalone HTML pages.
- Inspected `task-planner-lc.html`, `README.md`, `ARCHITECTURE.md`, `COMPONENTS.md`, and `UI_RULES.md` to measure the gap against the requested “life dial” experience.
- Ran the upstream `task-planner-lc.html` locally with a static server and verified it loads and edits schedules without a build step.
- Built `05_deliverables/life-dial-demo/` as a focused static prototype with a circular 24-hour dial, draggable time boundaries, preset day shapes, and auto-generated review text.
- Verified the new demo in the in-app browser: handle adjustment updates durations/review text, preset buttons work, copy flow works after adding a fallback, and the mobile viewport has no horizontal overflow.
- Upgraded the demo data model from a fixed four-category single-day array into per-day saved segment sets with editable labels, colors, order, and semantic types.
- Added date navigation plus “复制昨天排布” flow so the demo can preserve multiple days and compare yesterday vs today.
- Replaced the original rule list review with a multi-paragraph local generator that supports `教练型`、`策略型`、`朋友型` three-tone output.
- Found and fixed a local-date bug caused by using `toISOString()` for “today” in a browser-based daily planner.
- Found and fixed a persistence gap where renaming a category could be lost unless the input blurred; names now live-save while typing and fully render on blur.
- User feedback showed the upgraded planner still felt low-value in practice, even though the interaction technically worked.
- Pivoted the app from a planner/dial into an evening reflection journal centered on the real job: “write a diary after answering a few simple questions.”
- Replaced the dial UI with a guided prompt form covering mood, energy, what happened, what felt good, what got stuck, gratitude, and tomorrow’s focus.
- Implemented a local narrative generator that turns sparse fragments into a diary entry, four reflection cards, and a tomorrow anchor sentence.
- Added per-day journal persistence and a recent-nights history list so entries can be revisited by date.
- Verified in the browser that the new flow works with sparse input, tone switching, copy-all, date switching, history recall, and mobile width without overflow.

## 2026-06-21

- Repositioned the deliverable from a planner metaphor into a practical evening reflection journal after explicit user feedback that the prototype still felt low-value.
- Rewrote the user-facing UI around low-friction prompts instead of category editing and dial interactions.
- Verified that the journal still works when the user only fills a few short fragments instead of a full diary draft.
- Added keyword search to the recent-nights history and indexed both original inputs and generated output so past entries can be found from multiple memory cues.
- Browser-verified the search flow for hit, miss, and reset states on the local demo.
- Added PWA support: manifest, service worker, mobile install guidance, and generated icons for phone home-screen installation.
- Confirmed the local demo serves `manifest.webmanifest`, `sw.js`, and icon assets with `200` responses, and verified the install guidance renders in the browser.
- Documented that the current storage model remains device-local, so mobile availability is solved before cross-device sync.
- Added a minimal Supabase sync layer with `sync-config.js`, `supabase-schema.sql`, email magic-link login, manual push/pull, and lightweight auto-push after local edits.
- Chose whole-state snapshot sync for the first cloud version to keep the static app backend-simple and avoid premature merge logic.
- Found and fixed a PWA validation pitfall where the browser was still serving an older cached `app.js`; bumping the service worker cache name exposed the latest sync UI and logic.
- Browser-verified that the sync bar behaves correctly in unconfigured mode and that journal generation plus history search still work after the sync refactor.
