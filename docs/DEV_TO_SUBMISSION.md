---
title: "Breathcraft: A 100% Hands-Free Bio-Responsive Focus Game Powered by Presage SmartSpectra"
published: true
tags: devchallenge, presagechallenge, electron, accessibility
---

*This is a submission for the [Presage SmartSpectra SDK Challenge: Round Two](https://dev.to/challenges/presage-2026-12-09)*

## What I Built

**Breathcraft** is a 100% hands-free, bio-responsive cosmic focus game built as a native desktop app with **Electron** and the official **Presage SmartSpectra SDK (`@smartspectra/node-sdk v3.5.0`)**.

Instead of a keyboard or mouse, you pilot a glowing starship through cosmic gates using only your breath and presence. Slow, steady breathing raises your calm coherence and glides your ship smoothly through golden gates; fast or shallow breathing introduces gentle turbulence and illuminates a breathing-pacer halo to guide you back to center.

## Demo

- **Demo Video:** `[INSERT YOUTUBE LINK]`
- **GitHub Repo:** https://github.com/LarynaB/arcanumfleet-breathcraft

## Code

Full open-source Electron + SmartSpectra SDK repository with setup instructions:
https://github.com/LarynaB/arcanumfleet-breathcraft

## How It Responds to Human Signals

Breathcraft integrates `@smartspectra/node-sdk` (`v3.5.0`) in Electron's main process (`main.js`) and streams decoded physiological telemetry over a secure `contextBridge` IPC channel (`preload.js`) to a 60fps HTML5 Canvas renderer (`index.html`):

1. **Live Signals Used:**
   - **Breathing Rate (`rpm`)** — decoded from SmartSpectra protobuf `metrics` buffers via `decodeMetrics(buf)`.
   - **Pulse Rate (`bpm`)** — displayed live in the HUD alongside breathing rate.
   - **SDK Lifecycle & Positioning Hints** — `processingStatus` and `validationStatus` guide the user in real time.
2. **Real-Time Bio-Feedback Loop:**
   - Breathing smoothly around a calm cadence (~8–15 rpm) increases the **Calm Coherence** score, quiets turbulence, turns the ship and pacer halo emerald/cyan, and smoothly guides the starship through oncoming golden gates.
   - Elevated/shallow breathing increases visual turbulence and shifts the pacer halo to warm amber so the player can visibly feel and regulate their rhythm.

## Prize Categories

Entering **both** prize categories:

- **Best Game or Interactive Experience:** Live contactless breathing and pulse signals directly shape ship stability, pacer halo color, and gate-clearing flow in real time — turning breath regulation into an intuitive, zero-controller arcade loop.
- **Best Accessibility or Wellbeing Use:** Designed for people who want a calm micro-break or who benefit from **100% hands-free** interaction (motor accessibility, RSI recovery, or screen-fatigue resets). Every control is high-contrast, opt-in, and respectful.

## Consent and Data Handling

- **Explicit Camera Consent:** The webcam and SmartSpectra SDK never start on launch. A dedicated **Camera Consent & Responsible Data Handling** modal explains what is measured and requires an explicit click on **Allow Camera & Launch SmartSpectra** before `sdk.useCamera()` and `sdk.start()` are called.
- **Immediate Revocation & Deletion:** Clicking **Stop Camera** or closing the app immediately calls `sdk.stopAsync()` and `sdk.destroy()`. Clicking **Clear Session Data** wipes all in-memory metrics and scores immediately.
- **Storage, Retention & SDK Telemetry:** Breathcraft stores **zero** video files, images, or physiological logs on disk or in any external database — all metrics stay in volatile RAM for the active session only. Video frames are processed solely by the Presage SmartSpectra SDK in accordance with Presage's documented Telemetry and Privacy model (`PRESAGE_API_KEY` stays in local `.env` and is never exposed to the renderer). No third-party AI services are called.
- **Non-Medical Disclaimer:** Breathcraft is strictly for interactive play and everyday relaxation/focus — it is not a medical device and makes no diagnosis, treatment, or clinical claims.
