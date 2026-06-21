# Retrospective

## What Went Wrong

- The upstream project looked close at first glance, but its relevant page is still a linear schedule editor, not the requested drag dial.
- Browser-level drag verification in the in-app browser was less reliable by raw coordinates than expected, so validation had to switch to the component’s keyboard adjustment path.
- The first multi-day implementation used UTC-style date serialization, which made “today” drift by one day in a browser context.
- Category renaming initially depended on `change` semantics, which was too easy to miss during date switching.
- Even after the dial gained more features, the core product still did not feel useful enough to the user.

## What Repeated

- Local static demos keep benefiting from a fast “clone -> inspect docs -> serve with `http.server` -> browser-verify” path.
- Browser APIs that seem universal, like clipboard access, still need fallbacks in constrained environments.
- UI that looks simple often hides state-model upgrades; once “single day / fixed categories” became “multi-day / editable categories”, the data model had to change first.
- A working interaction is not the same as a useful product; direct user feedback can invalidate a whole metaphor even when the implementation is sound.

## What Became Reusable

- For static inspiration projects, first check whether there is any actual dependency surface before assuming setup complexity.
- If the inspiration repo only partially matches the desired interaction, extract the core experience into a standalone zero-dependency demo instead of reproducing the entire tool suite.
- For daily planners, derive dial boundaries from ordered segments rather than treating boundaries as the primary data structure.
- For browser-based calendar tools, serialize “today” with local date parts rather than `toISOString()`.
- For journaling tools, a fragment-first prompt flow is much closer to real nightly behavior than asking users to start with a blank page.
- For journaling history, search should index both the user's original fragments and the generated summary text because recall can start from either one.
- For simple static journaling tools that now need phone access, PWA is usually the right first shipping surface before native packaging.
- For the first cloud pass on a static tool, snapshot sync can be a good tradeoff before entry-level merge logic exists.
- When a PWA caches its app shell, frontend verification can lie unless you deliberately invalidate or version-bump cached assets after major script changes.

## What Should Be Upgraded Into A Global Rule

- Add a cross-project pitfall note that static inspiration repos should be split into two questions early: “Can it run?” and “Does it actually match the target interaction?”
- Add a cross-project pitfall note about local-day tools using UTC date strings by mistake.
- Add a cross-project pitfall note that if the user says a prototype “feels useless,” the right move is often a product-job pivot, not another round of feature polish on the same metaphor.
- Add a cross-project pitfall note that if a static prototype needs to behave like a phone app, installable PWA should usually come before App Store packaging.
- Add a cross-project pitfall note that PWA cache shells can hide new frontend code unless cache versions are bumped on meaningful asset changes.
