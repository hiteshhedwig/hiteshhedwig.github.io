# Project content gaps

Internal authoring diagnostic for the ten live project records. This document
describes the content that exists on branch `revamp/workstation-project-record-v1`.
It does not change project frontmatter, Markdown bodies, routes, or assets.

The project-record prototype renders only facts already present in the project
collection. The recommendations below require user-written copy or source media.
They should not be generated from layout assumptions.

## Collection-wide findings

- All ten records have a title, description, status, year, tags, and order.
- Seven records have real project images. Three have no image.
- Three records have an interactive demo route.
- Every project body has zero authored headings.
- SfM and YOLO ReID have empty bodies.
- No project has structured fields for role, team, duration, architecture,
  evaluation, results, failure cases, limitations, lessons, or future work.
- No Journal entry currently declares a matching `relatedProject` value.
- Demo sanitization is required before deployment. The known package issues are
  intentionally not reproduced here.

## W-01: Clean and Neat Implementation of Zhang's Checkerboard calibration

Existing structured content:

- Active, 2026
- Tags: Computer Vision, C++
- Repository link
- No images, demo route, or video
- 100 body words in a milestone list

Missing high-value authoring:

- Motivation for implementing Zhang calibration from scratch
- Intended scope and definition of completion
- System overview linking the milestones into one calibration pipeline
- Current technical decisions and validation approach
- Known limitations and next milestone
- Real visual evidence when available

Recommended user-written addition: a short implementation note explaining why
the project exists, what is complete today, how correctness will be checked, and
what remains before the calibration CLI is usable.

## W-02: IPT: Infrastructure Perception, Tracking, and Event Analytics

Existing structured content:

- Active, 2026
- Nine topics
- Repository, interactive demo, and video
- Two real images
- 199 body words covering the pipeline, features, dependencies, and future use

Missing high-value authoring:

- Personal role and boundaries of the work
- Data and scene-selection rationale
- Tracking and projection design decisions
- Event-analytics definitions
- Evaluation method and failure cases
- Limitations of the current two-scene checkpoint

Recommended user-written addition: convert the existing plain pipeline and
feature labels into authored headings, then add one compact evaluation section
and one limitations section grounded in the current demo scenes.

## W-03: LiftDepth Risk: Road-Aware Monocular BEV Occupancy and Object Risk

Existing structured content:

- Completed, 2026
- Six topics
- Repository, interactive demo, and video
- Six real images showing multiple stages of the visual pipeline
- 114 body words describing the models, projection, occupancy, and risk output

Missing high-value authoring:

- Motivation and intended use
- Architecture or stage-by-stage system explanation
- Camera geometry assumptions
- Definition of object risk
- Evaluation, failure cases, and limitations
- Explanation of how to read each existing image

Recommended user-written addition: a concise pipeline walkthrough keyed to the
six real images, followed by limitations of monocular depth and road masking.

## W-04: TUMTraf-V2X Infrastructure 3D Visualizer

Existing structured content:

- Completed, 2026
- Five topics
- Repository, interactive demo, and video
- Two real images
- 62 body words listing visualizer features

Missing high-value authoring:

- Motivation for combining LiDAR, cameras, boxes, and projection geometry
- Data loading and calibration flow
- Interaction model and technical decisions
- Validation of LiDAR-camera projection
- Limitations and deployment dependencies

Recommended user-written addition: explain one representative inspection task,
how the visualizer supports it, and how projection correctness was checked.

## W-05: SceneSense: RGB Reliability Monitor for Driving Scenes

Existing structured content:

- Completed, 2026
- Five topics
- Repository and video
- Four real images
- 524 body words, the longest project body
- Existing prose covers weak supervision, labels, model, baseline, evaluation,
  results, depth-error validation, video behavior, Grad-CAM, and stack

Missing high-value authoring:

- Authored headings and a clearer reading sequence
- Explicit motivation and intended downstream use
- Dataset split and evaluation details
- Failure cases and limitations of noisy caption-derived labels
- Clear connection between the four images and the written evidence

Recommended user-written addition: preserve the factual prose but organize it
under method, validation, findings, and limitations headings. Add only details
that can be supported by the actual experiment records.

## W-06: Activation Function Ablation Study for 3D Point Cloud Classification

Existing structured content:

- Completed, 2025
- Three topics
- Repository
- One real results image
- 40 body words reporting accuracy, latency, and deployment observations

Missing high-value authoring:

- Experimental question and fairness controls
- ModelNet10 setup and measurement protocol
- Run-to-run variability
- Interpretation of the existing plot
- Limitations and reproducibility details

Recommended user-written addition: a short experiment record describing the
single-switch comparison, measurement setup, and what the result does not prove.

## W-07: Lightweight BEV Transformer, Attention and Temperature

Existing structured content:

- Completed, 2025
- Three topics
- Repository
- One real attention screenshot
- 91 body words describing synthetic grids, model scale, queries, and attention

Missing high-value authoring:

- Motivation for studying temperature
- Exact experiment variants
- Interpretation of attention changes
- Downstream prediction behavior
- Limitations of synthetic BEV rectangles
- Explanation of the existing image

Recommended user-written addition: state the experiment question, compare the
tested temperatures, and explain what can and cannot be inferred from the
synthetic setup.

## W-08: SfM, an attempt to write clean and readable code for an SfM pipeline

Existing structured content:

- Completed, 2023
- Three topics
- Repository
- No images, demo, or video
- Zero body words

Missing high-value authoring:

- Motivation and intended audience
- Implemented pipeline stages
- Architecture and code-organization decisions
- Input data and reconstruction output
- Validation, limitations, and future work
- Real visual evidence

Recommended user-written addition: at minimum, document the implemented stages,
what makes the code readable, one dataset used for validation, and the current
limits. Add a real reconstruction image only when a source artifact exists.

## W-09: Hide in image

Existing structured content:

- Completed, 2023
- One topic
- No repository, demo, or video link
- One 94 by 94 pixel image
- 90 body words containing a long input quotation and an unfinished output label

Missing high-value authoring:

- Purpose and method
- Input and output definition
- Encoding and decoding behavior
- Repository or implementation link, if one exists
- Explanation of the tiny image
- Limitations and completion status

Recommended user-written addition: replace the unfinished presentation with a
short factual description of the hiding method and a clear input/output example.
Do not enlarge or replace the source image without an authentic project asset.

## W-10: Yolov8+tracking ReID demo

Existing structured content:

- Completed, 2023
- Two topics
- Repository
- No image, current demo route, or video
- Zero body words

Missing high-value authoring:

- Motivation and intended scenario
- Tracking and re-identification method
- Data or video source
- What the repository currently demonstrates
- Evaluation and known failure cases
- Real visual evidence or verified demo availability

Recommended user-written addition: document the implemented tracking and ReID
flow, the input used, and one honest failure mode. Add media only from the real
project output.

## Authoring priority

1. SfM and YOLO ReID need enough authored context to explain what exists.
2. IPT, LiftDepth, TUMTraf, and SceneSense would benefit most from structured
   technical headings and limitations grounded in their existing evidence.
3. Zhang needs a current-state and validation note while it remains Active.
4. Activation and Lightweight BEV need experiment-method context.
5. Hide needs a content decision about whether the record is complete enough to
   remain part of the main Work experience.
