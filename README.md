# SignalBoard — speak without touching

Hands-free communication board + gesture-training game powered by live human
signals from the **Presage SmartSpectra SDK**. Entry for the DEV Presage
SmartSpectra SDK Challenge: Round Two — Overall + Best Game or Interactive
Experience + Best Accessibility or Wellbeing Use.

Tiles auto-scan. **Smile to choose. Surprise to go back.** Breathing rate sets
the scan speed (calmer breath, gentler scan); pulse and HRV are shown as a calm
indicator. Signal Quest mode turns the same gestures into a training game.
Keyboard fallback (Space / Backspace) and speech output included.

## Run it (60 seconds, no key needed)

```bash
npm run demo        # simulated signals, clearly labelled — test every reaction
# open http://127.0.0.1:4173
```

## Run with live SmartSpectra signals

1. Get a free API key at https://physiology.presagetech.com
   (challenge promo `PRESAGEDEV26`: 2 months Premium free, then Free, no charge).
2. `npm install`
3. Live camera: `SMARTSPECTRA_API_KEY=<key> npm start`
   Or measure a video file: `SMARTSPECTRA_API_KEY=<key> SIGNAL_VIDEO=/path/clip.mp4 npm start`

`server.js` creates one `SmartSpectraSDK` with breathing + cardio + face metric
bundles, `enableTelemetry: false`, decodes the `metrics` event with
`decodeMetrics()`, and streams pulse / breathing / HRV / top expression to the
browser over SSE. The key stays server-side.

Metric field paths verified against installed SDK 3.5.0 types (18 Dec 2026):
`decodeMetrics` comes from `@smartspectra/node-sdk/messages` (decoded protobuf;
the main entry returns the raw Buffer), pulse/breathing are arrays of
measurements (latest wins), HRV is `rmssd`, expressions are an array whose
latest entry carries `scores[{type, confidence}]` with numeric `ExpressionType`.

## Consent & data handling

Camera measurement is opt-in via the consent dialog and only runs during a
session. Frames are never recorded, uploaded, or stored by this app. SDK
telemetry is off. No data is shared or retained; closing the page ends the
session. Signals are interaction inputs only — no diagnosis, treatment, or
medical decision-making. Simulated mode uses synthetic data, no camera.

## Tests

`npm test` — scan-speed mapping and gesture debounce logic (no SDK load).

MIT license. Built with AI assistance, as the challenge explicitly allows.


## Live demo & video

- Live simulated demo (no camera, no API key): https://riansherin.github.io/signalboard-smartspectra/
- Demo video: [demo.mp4](demo.mp4)
- Live SmartSpectra mode: run locally with your own server-side `PRESAGE_API_KEY` (see Setup above). The hosted demo is clearly labelled Simulated and never asks for or exposes an API key.
