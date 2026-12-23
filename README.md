# Breathcraft × Presage SmartSpectra

- **Live Web Preview:** https://arcanumfleet.tech/breathcraft.html
- **Demo Video:** https://youtu.be/OLtXzudYVME

**Breathcraft** is a 100% hands-free, bio-responsive cosmic focus game built with **Electron** and the official **Presage SmartSpectra SDK (`@smartspectra/node-sdk v3.5.0`)**.

Your webcam reads live contactless **breathing rate** and **pulse** via SmartSpectra — calm, steady breathing stabilizes your starship's altitude and aligns it with golden cosmic gates; fast/shallow breathing triggers gentle turbulence and activates a visual breath-pacer halo.

## Features
- **Live Presage SmartSpectra Integration:** Uses `@smartspectra/node-sdk` (`SmartSpectraSDK`, `useCamera`, `processingStatus`, `validationStatus`, and protobuf `decodeMetrics(buf)`) in Electron's main process with secure IPC (`contextIsolation: true`).
- **100% Hands-Free Gameplay (Accessibility & Wellbeing):** Zero keyboard or mouse input required during flight — playable purely through breath and presence.
- **Explicit Consent & Responsible Data Handling:**
  - Camera never activates until the user clicks **Allow Camera & Launch SmartSpectra**.
  - One-click **Stop Camera** and **Clear Session Data**.
  - Zero local video recording or storage; metrics live only in volatile memory.
  - Wellness & play only — not a medical device.

## Quickstart

```bash
git clone https://github.com/LarynaB/arcanumfleet-breathcraft.git
cd arcanumfleet-breathcraft
npm install
cp .env.example .env
# Edit .env and add your PRESAGE_API_KEY from https://physiology.presagetech.com/
npm start
```
