---
title: "SignalBoard: Speak Without Touching — a SmartSpectra communication board + gesture game"
published: false
tags: presagechallenge, accessibility, webdev, ai
---

*This is a submission for the [Presage SmartSpectra SDK Challenge: Round Two](https://dev.to/challenges/presage-2026-12-09)*

## What I built

**SignalBoard** is a hands-free communication board for people who cannot use
hands or voice — and for anyone whose hands are full. Phrase tiles scan
automatically; you **smile to choose** and look **surprised to go back**. Your
breathing rate sets the scan speed, and pulse/HRV drive a calm indicator.
**Signal Quest** mode turns the same gestures into a training game, so learning
the board feels like play, not therapy homework.

## Prize categories

Best Game or Interactive Experience + Best Accessibility or Wellbeing Use
(and Overall).

## Demo

[DEMO VIDEO LINK — must clearly show live SmartSpectra signal in action]
[REPO LINK] · Run `npm run demo` for labelled simulated signals with no key,
or add a free SmartSpectra key for live camera / video-file measurement.

## How SmartSpectra is used

Node server creates `SmartSpectraSDK` (breathing + cardio + face bundles,
telemetry off), decodes `metrics` with `decodeMetrics()`, streams pulse,
breathing, HRV and top expression to the browser over SSE. Expression spikes
select/undo tiles; breathing continuously retunes scan speed — the signals are
the interface, not decoration.

## Consent and Data Handling

Opt-in consent dialog before any measurement. Frames never recorded, uploaded
or stored by the app; SDK telemetry off; API key server-side only; nothing
retained after the session. No diagnosis/treatment claims — signals are
interaction inputs only. Simulated mode is synthetic and labelled.

Built with AI assistance, as the challenge allows.
