# Hands@Work — Browser Demo

A single-round, no-backend port of the iPad gameplay so anyone can try it in a browser. Mirrors the work sequence + hotspot + bulldozer + boss mechanics, FLOW state, near-miss cascade, final-push tempo, and weathered visual style.

## Run locally

```bash
npm install
npm run dev
```

Open the URL printed in the terminal (default `http://localhost:5174`).

## Share with a client (online sandbox)

Two easy options:

1. **CodeSandbox** — go to https://codesandbox.io/, choose "Import from GitHub" or "Upload folder", point at this `web-demo` directory. CodeSandbox auto-detects Vite + React and gives you a public URL to share.
2. **StackBlitz** — go to https://stackblitz.com/, "Open from GitHub", or drag-drop. Same auto-detection.

Either of those gives a hosted URL the client can open on desktop, tablet, or phone — no install required.

## What's in (and not in) the demo

In:
- Three concurrent hazards (hotspot pad, bulldozer reversing, foreman barking).
- Work sequence clipboard with target order + 2×2 input grid.
- Streak / FLOW bonus, near-miss cascade with recovery bonus, "FINAL PUSH" tempo in the last 25s.
- Weathered visuals, animated SVG bulldozer (rolling tracks, exhaust, blade jitter), foreman with mood states.
- Summary screen with reaction-time breakdown and consistency.

Not in (kept simple for the demo):
- Player profile / tournament codes / leaderboards.
- Audio (no asset dependency to keep the sandbox tiny).
- Haptics (no browser equivalent on most devices).
- CloudKit / score submission.
