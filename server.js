// SignalBoard server. Zero web-framework dependencies: plain Node http + SSE.
//
// Signal sources:
//  - simulated (default, no key/camera): clearly-labelled synthetic signals so
//    judges can test every reaction instantly.
//  - sdk: real Presage SmartSpectra Node SDK. Requires SMARTSPECTRA_API_KEY
//    (free at physiology.presagetech.com) and either a camera on this machine
//    (useCamera) or SIGNAL_VIDEO=/path/to/clip.mp4 (useFile).
// The API key stays server-side, telemetry is off, no frames are stored.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), 'public');
const port = Number(process.env.PORT || 4173);
const source = process.env.SIGNAL_SOURCE || (process.env.SMARTSPECTRA_API_KEY ? 'sdk' : 'simulated');

const clients = new Set();
let latest = { source, pulse: null, breathing: null, hrv: null, expression: null, expressionScore: null, at: Date.now() };

function broadcast() {
  const payload = `data: ${JSON.stringify(latest)}\n\n`;
  for (const res of clients) res.write(payload);
}
function publish(patch) { latest = { ...latest, ...patch, at: Date.now() }; broadcast(); }

// --- Simulated signals: smooth, human-like, gesture spikes for demo/testing.
function startSimulated() {
  let t = 0;
  setInterval(() => {
    t += 0.25;
    const gesture = Math.sin(t / 9) > 0.985; // periodic "smile" spike
    publish({
      pulse: Math.round(72 + Math.sin(t / 7) * 5),
      breathing: Math.round((13 + Math.sin(t / 11) * 2) * 10) / 10,
      hrv: Math.round(48 + Math.sin(t / 13) * 9),
      expression: gesture ? 'happy' : 'neutral',
      expressionScore: gesture ? 92 : 18,
    });
  }, 250);
}

// --- Real SmartSpectra SDK integration (dynamic import: simulated mode and
// tests never load the native SDK).
const EXPRESSIONS = ['unspecified', 'angry', 'contempt', 'disgust', 'fear', 'happy', 'neutral', 'sad', 'surprise'];
const last = (arr) => (Array.isArray(arr) && arr.length ? arr[arr.length - 1] : null);

async function startSdk() {
  const { SmartSpectraSDK, CameraSelection, breathingMetrics, cardioMetrics, faceMetrics } =
    await import('@smartspectra/node-sdk');
  // decodeMetrics from the messages entry point returns the decoded protobuf
  // Metrics object (the main entry's version returns the raw Buffer).
  const { decodeMetrics } = await import('@smartspectra/node-sdk/messages');
  const sdk = new SmartSpectraSDK({
    apiKey: process.env.SMARTSPECTRA_API_KEY,
    requestedMetrics: [...breathingMetrics, ...cardioMetrics, ...faceMetrics],
    enableTelemetry: false,
  });
  sdk.on('metrics', (buf) => {
    const m = decodeMetrics(buf);
    const expr = last(m.face?.expression);
    const top = (expr?.scores || []).slice().sort((a, b) => b.confidence - a.confidence)[0];
    publish({
      pulse: last(m.cardio?.pulseRate)?.value ?? latest.pulse,
      breathing: last(m.breathing?.rate)?.value ?? latest.breathing,
      hrv: last(m.cardio?.hrv)?.rmssd ?? latest.hrv,
      expression: top ? (EXPRESSIONS[top.type] || 'neutral') : latest.expression,
      expressionScore: top ? Math.round(top.confidence) : latest.expressionScore,
    });
  });
  sdk.on('error', (code, message, retryable) =>
    console.error('SmartSpectra error', code, message, 'retryable=', retryable));
  if (process.env.SIGNAL_VIDEO) sdk.useFile(process.env.SIGNAL_VIDEO);
  else sdk.useCamera(CameraSelection.default);
  sdk.start();
  console.log(`SmartSpectra SDK live (${process.env.SIGNAL_VIDEO ? 'file' : 'camera'} input, telemetry off)`);
}

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
http.createServer(async (req, res) => {
  if (req.url === '/events') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', connection: 'keep-alive' });
    res.write(`data: ${JSON.stringify(latest)}\n\n`);
    clients.add(res); req.on('close', () => clients.delete(res)); return;
  }
  const path = normalize(join(root, req.url === '/' ? 'index.html' : req.url.split('?')[0]));
  if (!path.startsWith(root)) { res.writeHead(403).end(); return; }
  try {
    const body = await readFile(path);
    res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' }).end(body);
  } catch { res.writeHead(404).end('not found'); }
}).listen(port, () => console.log(`SignalBoard http://127.0.0.1:${port} (source: ${source})`));

if (source === 'sdk') startSdk().catch((e) => { console.error('SDK start failed:', e.message); startSimulated(); });
else startSimulated();
