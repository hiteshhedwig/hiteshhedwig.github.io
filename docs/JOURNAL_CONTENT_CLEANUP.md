# Journal content cleanup — deferred work ledger

Content problems the Journal presentation system renders gracefully but does
**not** fix. Each needs original material or an explicit decision from Hitesh.
None of these were touched during the presentation redesign or the live
integration; executing any row below is a separate, deliberate content task.

## 1. Filename / URL does not match the actual article

Renaming any of these changes its public URL (`/blog/<filename>`), breaking
inbound links unless redirects are added. Decision needed per file: keep the
odd URL, or rename + redirect.

| File (current route) | Actual title |
| --- | --- |
| `2026-01-08-paper-reading-system.md` | Intuition behind Random Forest |
| `2026-02-20-sim-to-real-transfer.md` | [Spirituality] Contemplating on Great Verses By Yogi Vasistha |
| `2025-11-15-kalman-filters.md` | Implementation of Xception Model |
| `2025-07-22-books-that-changed-me.md` | Biggest Computer Vision Dataset on Internet |
| `2025-09-03-ros2-package-from-scratch.md` | Changing Folder Name for model training |
| `2026-03-12-cpp-for-perception.md` | A tutorial on go-rpi-rgb-led-matrix |
| `2026-04-19-try-stuff.md` | A Concept and Code Beginner's Guide to CRC |

Recommended: rename the four whose mismatch is most misleading (random-forest,
spirituality, xception, dataset) with redirect stubs; low priority.

## 2. Missing local figures — paper review

`2024-03-27-paper-review-single-image-camera-calibration-…` (route unchanged)
references 11 images under `/hedwig_explains/img/sic/assets/…` that do not
exist in `public/`. They render as the designed "Figure unavailable" state.
Fix requires the original exported assets (likely in the old blog export or
Research OS source); copy them to `public/images/blog/<slug>/` and update the
paths. No URL change. Do not regenerate these figures.

## 3. Dead external equation images — CRC article

`2026-04-19-try-stuff.md`: equations were rendered through
`www.sciweavers.org/tex2img`, which is offline. External images cannot be
existence-checked at build time, so these show the browser's broken state.
Fix: rewrite each equation as `$…$` KaTeX source (the pipeline supports it).
No URL change. Needs the equations re-derived from context — an authoring
task, not a find/replace.

## 4. Legacy codecogs equation images — paper review

Five `latex.codecogs.com` SVGs remain readable (dark mode seats them on the
warm matte) but depend on a third-party service. Recommended eventual fix:
convert to inline `$…$` source. No URL change. Low urgency.

## 5. Broken external diagram — random-forest article

`2026-01-08-paper-reading-system.md` embeds a Wikimedia URL that 404s.
Replace with a stable source or a local copy. No URL change.

## 6. Article types — all posts still default to "Article"

No legacy frontmatter was rewritten; typed labels and index filters activate
only when real `type:` values are assigned. Suggested (from the design-lab
exploration): backpropagation + lidar → Technical explainer; paper review →
Paper review; learn-any-language + spirituality → Essay; random-forest →
Research note; CRC + led-matrix → Tutorial. Needs a decision for: mobilenet,
xception, folder-rename, dataset. Assign via the admin. No URL change.

## 7. Heroes — none assigned

Every article currently uses the typography-led `none` header, which is
correct. Assigning real heroes (`heroImage`/`heroAlt`/`heroMode`) is a
per-article editorial choice; the provisional design-lab backprop hero was
never written to real frontmatter. No URL change.

## 8. Weak alt text

Legacy alts like `photo`, `photo3`, `Pasted image 20240325...` (paper review
and others) carry no meaning for assistive users; the missing-figure state
exposes them verbatim. Rewrite alongside the figure restoration in §2.
