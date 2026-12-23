const path = require("path");
require("dotenv").config();
if (!process.env.PRESAGE_API_KEY) {
  require("dotenv").config({ path: path.resolve(__dirname, "../../secrets/.env") });
}
const { app, BrowserWindow, ipcMain } = require("electron");
const {
  SmartSpectraSDK,
  CameraSelection,
  SmartSpectraLogLevel,
  decodeMetrics,
} = require("@smartspectra/node-sdk");

let mainWindow = null;
let sdk = null;
let sessionActive = false;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1120,
    height: 760,
    backgroundColor: "#070b14",
    title: "Breathcraft — Presage SmartSpectra Bio-Responsive Focus Game",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, "index.html"));
  mainWindow.on("closed", () => {
    stopSdk();
    mainWindow = null;
  });
}

function sendToRenderer(channel, payload) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send(channel, payload);
  }
}

async function stopSdk() {
  sessionActive = false;
  if (!sdk) return;
  const current = sdk;
  sdk = null;
  try {
    if (typeof current.stopAsync === "function") {
      await current.stopAsync();
    } else if (typeof current.stop === "function") {
      current.stop();
    }
  } catch (_) {}
  try {
    if (typeof current.destroy === "function") {
      current.destroy();
    }
  } catch (_) {}
}

ipcMain.handle("breathcraft:check-env", async () => {
  const hasKey = Boolean((process.env.PRESAGE_API_KEY || "").trim());
  return { hasKey };
});

ipcMain.handle("breathcraft:start", async (_event, opts = {}) => {
  if (!opts.consentGranted) {
    return { ok: false, error: "Explicit camera consent is required before starting SmartSpectra." };
  }
  const apiKey = (process.env.PRESAGE_API_KEY || "").trim();
  if (!apiKey) {
    return { ok: false, error: "PRESAGE_API_KEY is not set in .env." };
  }

  await stopSdk();

  try {
    sdk = new SmartSpectraSDK({
      apiKey,
      logLevel: SmartSpectraLogLevel ? SmartSpectraLogLevel.WARN : undefined,
    });

    let loggedOnce = false;
    const handleMetrics = (buf) => {
      let data = buf;
      try {
        if (buf instanceof Uint8Array || Buffer.isBuffer(buf)) {
          data = decodeMetrics(buf);
        }
      } catch (_) {}

      if (!loggedOnce && data && typeof data === "object") {
        loggedOnce = true;
        console.log("[Breathcraft] First decoded SmartSpectra payload:", JSON.stringify(data).slice(0, 400));
      }

      const lastVal = (arr) => {
        if (!Array.isArray(arr) || !arr.length) return null;
        const item = arr[arr.length - 1];
        return typeof item === "number" ? item : item?.value ?? null;
      };
      const pulse =
        lastVal(data?.pulse?.rate) ??
        lastVal(data?.pulse?.pulseRate) ??
        data?.pulse?.pulseRateStrict?.value ??
        lastVal(data?.cardio?.pulseRate) ??
        data?.cardio?.pulseRateStrict?.value ??
        data?.pulseRate ??
        null;
      const breathing =
        lastVal(data?.breathing?.rate) ??
        lastVal(data?.breathing?.breathingRate) ??
        data?.breathing?.breathingRateStrict?.value ??
        data?.breathingRate ??
        null;
      const hrv =
        lastVal(data?.pulse?.hrv) ??
        data?.cardio?.hrv ??
        data?.hrv ??
        null;

      sendToRenderer("breathcraft:metrics", {
        ts: Date.now(),
        pulse: typeof pulse === "number" && Number.isFinite(pulse) ? Number(pulse.toFixed(1)) : null,
        breathing: typeof breathing === "number" && Number.isFinite(breathing) ? Number(breathing.toFixed(1)) : null,
        hrv: typeof hrv === "number" && Number.isFinite(hrv) ? Number(hrv.toFixed(1)) : null,
        rawKeys: data && typeof data === "object" ? Object.keys(data).slice(0, 8) : [],
      });
    };

    sdk.on("metrics", handleMetrics);
    sdk.on("accumulatedMetrics", handleMetrics);

    let lastStatus = "";
    const emitStatus = (text) => {
      const clean = String(text || "").trim();
      if (!clean || clean === lastStatus) return;
      lastStatus = clean;
      sendToRenderer("breathcraft:status", { status: clean });
    };

    sdk.on("processingStatus", (st) => {
      emitStatus(`SDK: ${st}`);
    });

    sdk.on("validationStatus", (_code, _ts, hint) => {
      if (hint) emitStatus(hint);
    });

    sdk.on("error", (code, message) => {
      console.error("[Breathcraft SDK Error]", code, message);
      emitStatus(`Notice: ${message || code}`);
    });

    if (typeof sdk.useCamera === "function") {
      sdk.useCamera(CameraSelection ? CameraSelection.DEFAULT : undefined);
    }
    sdk.start();
    sessionActive = true;
    sendToRenderer("breathcraft:status", { status: "LIVE_CAMERA_ACTIVE" });
    return { ok: true };
  } catch (err) {
    await stopSdk();
    return { ok: false, error: err?.message || String(err) };
  }
});

ipcMain.handle("breathcraft:stop", async () => {
  await stopSdk();
  sendToRenderer("breathcraft:status", { status: "STOPPED" });
  return { ok: true };
});

app.whenReady().then(createWindow);
app.on("window-all-closed", async () => {
  await stopSdk();
  if (process.platform !== "darwin") app.quit();
});
app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
