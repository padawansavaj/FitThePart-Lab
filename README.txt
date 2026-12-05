FIT THE PART — Tracking Comparison Lab v0.0.4
Author: NotPopular. Experimental R&D only.

IPHONE: unzip, upload index.html, app.mjs, safeguards.mjs, test.mjs, README.txt to the root of the existing FitThePart-Lab GitHub Pages repository. Commit changes to main. Open the published HTTPS site in Safari and confirm v0.0.4. If cached, refresh or add ?v=004 to the page URL. Camera requires HTTPS or localhost; downloaded HTML in Files is not supported.
WINDOWS: extract, run a local static server (e.g. python -m http.server 8000), then open http://localhost:8000 in Chrome/Edge.

TEST PROCEDURE
1. Start camera; GPU selected. Stand safely clear of furniture with whole body and feet visible. Keep only one person in frame.
2. Record a three-second clip. Start with normal stance, then move closer/farther without leaving the frame. Hold still through the deadline. Compare all models. Inspect matching frames using the dropdown and slider. Export JSON report.
3. On the same recording select Heavy → Full → Lite and compare again. Export a separate report (rename if needed). This isolates some order effects, not all thermal or GPU effects.
4. Run both hybrid benchmarks (Lite → Heavy and Full → Heavy); export another report. They are sequential replays, not live performance tests.
5. Repeat with crossed arms, brief hidden wrist, abrupt direction change, and feet deliberately cropped. Use the checklist and export each report. Set manual marks after recording (new capture resets checklist). If CPU is needed, change delegate and record again; do not compare GPU and CPU as if identical.

CHANGES
- Anatomical validation uses estimated world-coordinate segment lengths, not screen-coordinate lengths or screen jumps. Missing world segment data fails validation. Segment baseline uses 30% symmetric tolerance; stale reference can be reacquired after 750 ms and 3 mutually consistent candidate lengths, followed by 3 reliable recovery observations (including the reacquisition observation). These are experimental thresholds; persistent wrong estimates may still be reacquired. Predictions and persistence never verify a pose. No identity tracking; use one player and fixed camera.
- 17 required landmarks including both heels and toes. Reject nonfinite and out-of-frame coordinates. Per-landmark rejection counts and frame-specific reasons. Missing landmarks cannot pass.
- A fresh video-frame callback at or after 3000 ms, within 150 ms, is required for deadline verification. Polling fallback permits analysis but never deadline verification. Browser timing does not establish exact camera sensor exposure time. No earlier frame can substitute. No game score.
- Three warm-up calls separated from steady inference timings. VIDEO warmup primes the tracker with the first frame. Report loading, warmup, mean, median, p95 and max. Compare model order manually; export each run before changing order. Hybrid reports separate model load and inference costs. No claim of actual FPS or pose accuracy.

PRIVACY / DEPENDENCIES: frames held in RAM, cleared on stop/new recording; no camera images or landmarks in JSON export. Application does not transmit camera imagery. CDN and model network requests occur; internet required for pinned @mediapipe/tasks-vision 0.10.22-rc.20250304 and Google's pose_landmarker Lite/Full/Heavy float16 v1 model files. No weights bundled. MediaPipe source license https://github.com/google-ai-edge/mediapipe/blob/master/LICENSE; model and dependency licensing and patent clearance pending. This is not a native app or commercial release.

AUDIT: node --check app.mjs; node --check safeguards.mjs; node test.mjs (36 synthetic assertions). No real camera, browser, iPhone GPU or anatomical ground-truth tests performed in development environment.
