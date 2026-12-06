"use strict";

const canvas = document.getElementById("gameCanvas");
const context = canvas.getContext("2d");
const statusBadge = document.getElementById("statusBadge");
const pauseButton = document.getElementById("pauseButton");
const restartCurrentButton = document.getElementById("restartCurrentButton");
const musicButton = document.getElementById("musicButton");
const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");
const tableOverlay = document.getElementById("tableOverlay");
const levelSelection = document.getElementById("levelSelection");
const overlayKicker = document.getElementById("overlayKicker");
const overlayTitle = document.getElementById("overlayTitle");
const overlayMessage = document.getElementById("overlayMessage");
const levelDisplay = document.getElementById("levelDisplay");
const timerDisplay = document.getElementById("timerDisplay");
const scoreDisplay = document.getElementById("scoreDisplay");
const targetCounter = document.getElementById("targetCounter");
const powerMeter = document.getElementById("powerMeter");
const powerFill = document.getElementById("powerFill");
const powerValue = document.getElementById("powerValue");
const powerHint = document.getElementById("powerHint");
const startButtonLabel = document.getElementById("startButtonLabel");
const restartButtonLabel = document.getElementById("restartButtonLabel");
const playLevelTwoButton = document.getElementById("playLevelTwoButton");
const playLevelOneButton = document.getElementById("playLevelOneButton");
const playLevelThreeButton = document.getElementById("playLevelThreeButton");
const playLevelFourButton = document.getElementById("playLevelFourButton");
const playLevelFiveButton = document.getElementById("playLevelFiveButton");
const scorePanel = document.getElementById("scorePanel");
const shotsProgress = document.getElementById("shotsProgress");
const shotsDisplay = document.getElementById("shotsDisplay");

let canvasWidth = 0;
let canvasHeight = 0;
let animationFrameId = null;
let gameState = "READY";
let lastTimerTime = null;
let lastTimerText = null;
let lastFrameTime = null;
let ballsInitialized = false;
let currentLevel = 1;
let powerDragging = false;
let hasShot = false;
let powerDragStartX = 0;
let powerDragStartY = 0;
let shotPower = 0;
let audioContext = null;
let musicEnabled = false;
let musicIntervalId = null;
let musicNoteIndex = 0;
let musicActivationId = 0;
let lastCollisionSoundTime = 0;
const MAX_POWER_DRAG = 150;
const MIN_SHOT_POWER = 0.035;
const MAX_SHOT_SPEED = 760;
const MUSIC_NOTE_FREQUENCIES = [220, 261.63, 329.63, 392, 329.63, 293.66];
const MUSIC_NOTE_INTERVAL_MS = 760;
const aimState = {
  active: false,
  angle: 0,
  targetAngle: 0,
  pointerDistance: 0
};
const ROLLING_FRICTION = 62;
const BALL_RESTITUTION = 0.96;
const CUSHION_RESTITUTION = 0.88;
const OBSTACLE_RESTITUTION = 0.86;
const STOP_SPEED = 7;
const cueBallTemplate = {
  type: "cue",
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  radius: 0,
  baseColor: "#f8f6ec",
  highlightColor: "#ffffff",
  darkColor: "#b9b8b0"
};
const LEVEL_CONFIGS = {
  1: {
    title: "BILLIARDS BASICS",
    instructions:
      "Pocket all 5 targets in 2 minutes. Use the cushions for simple bank shots.",
    timerSeconds: 120,
    targetBalls: [
      { type: "target", number: 1, rackColumn: 0, rackRow: 0, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#f2c51c", highlightColor: "#fff177", darkColor: "#936d09" },
      { type: "target", number: 2, rackColumn: 1, rackRow: 0, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#2466d2", highlightColor: "#80b7ff", darkColor: "#102d70" },
      { type: "target", number: 3, rackColumn: 1, rackRow: 1, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#d8322f", highlightColor: "#ff9180", darkColor: "#741717" },
      { type: "target", number: 4, rackColumn: 2, rackRow: 0, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#773eb5", highlightColor: "#c58cff", darkColor: "#35165d" },
      { type: "target", number: 5, rackColumn: 2, rackRow: 1, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#e98222", highlightColor: "#ffc276", darkColor: "#82400c" }
    ],
    obstacles: []
  },
  2: {
    title: "MOVING GEOMETRY",
    instructions:
      "Pocket all 6 targets in 1:15. Find precise bank angles around both moving bumpers.",
    timerSeconds: 75,
    targetBalls: [
      { type: "target", number: 1, layoutX: 0.86, layoutY: 0.17, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#f2c51c", highlightColor: "#fff177", darkColor: "#936d09" },
      { type: "target", number: 2, layoutX: 0.89, layoutY: 0.46, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#2466d2", highlightColor: "#80b7ff", darkColor: "#102d70" },
      { type: "target", number: 3, layoutX: 0.84, layoutY: 0.77, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#d8322f", highlightColor: "#ff9180", darkColor: "#741717" },
      { type: "target", number: 4, layoutX: 0.69, layoutY: 0.24, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#773eb5", highlightColor: "#c58cff", darkColor: "#35165d" },
      { type: "target", number: 5, layoutX: 0.72, layoutY: 0.51, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#e98222", highlightColor: "#ffc276", darkColor: "#82400c" },
      { type: "target", number: 6, layoutX: 0.69, layoutY: 0.79, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#29944d", highlightColor: "#90e5a0", darkColor: "#124c2b" }
    ],
    obstacles: [
      { xRatio: 0.45, yRatio: 0.43, amplitudeRatio: 0.035, frequency: 0.72, phase: 0 },
      { xRatio: 0.55, yRatio: 0.57, amplitudeRatio: 0.035, frequency: 0.72, phase: Math.PI }
    ]
  },
  3: {
    title: "ADVANCED BANK SHOTS",
    instructions:
      "Pocket all 8 targets in 1:05. Find bank angles around three moving bumpers.",
    timerSeconds: 65,
    targetBalls: [
      { type: "target", number: 1, layoutX: 0.89, layoutY: 0.14, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#f2c51c", highlightColor: "#fff177", darkColor: "#936d09" },
      { type: "target", number: 2, layoutX: 0.90, layoutY: 0.38, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#2466d2", highlightColor: "#80b7ff", darkColor: "#102d70" },
      { type: "target", number: 3, layoutX: 0.89, layoutY: 0.59, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#d8322f", highlightColor: "#ff9180", darkColor: "#741717" },
      { type: "target", number: 4, layoutX: 0.89, layoutY: 0.86, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#773eb5", highlightColor: "#c58cff", darkColor: "#35165d" },
      { type: "target", number: 5, layoutX: 0.72, layoutY: 0.25, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#e98222", highlightColor: "#ffc276", darkColor: "#82400c" },
      { type: "target", number: 6, layoutX: 0.76, layoutY: 0.46, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#29944d", highlightColor: "#90e5a0", darkColor: "#124c2b" },
      { type: "target", number: 7, layoutX: 0.72, layoutY: 0.68, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#8f2638", highlightColor: "#e77b8c", darkColor: "#48111c" },
      { type: "target", number: 8, layoutX: 0.76, layoutY: 0.84, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#202323", highlightColor: "#777d7a", darkColor: "#050606" }
    ],
    obstacles: [
      { xRatio: 0.41, yRatio: 0.34, amplitudeRatio: 0.025, frequency: 0.62, phase: 0 },
      { xRatio: 0.52, yRatio: 0.51, amplitudeRatio: 0.025, frequency: 0.62, phase: Math.PI },
      { xRatio: 0.63, yRatio: 0.68, amplitudeRatio: 0.025, frequency: 0.48, phase: Math.PI / 2 }
    ]
  },
  4: {
    title: "PRECISION CHALLENGE",
    instructions:
      "Pocket all 6 targets in 1:00. You have 8 shots—bank around two moving hazards.",
    timerSeconds: 60,
    allowedShots: 8,
    targetBalls: [
      { type: "target", number: 1, layoutX: 0.94, layoutY: 0.12, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#f2c51c", highlightColor: "#fff177", darkColor: "#936d09" },
      { type: "target", number: 2, layoutX: 0.94, layoutY: 0.34, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#2466d2", highlightColor: "#80b7ff", darkColor: "#102d70" },
      { type: "target", number: 3, layoutX: 0.94, layoutY: 0.66, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#d8322f", highlightColor: "#ff9180", darkColor: "#741717" },
      { type: "target", number: 4, layoutX: 0.94, layoutY: 0.88, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#773eb5", highlightColor: "#c58cff", darkColor: "#35165d" },
      { type: "target", number: 5, layoutX: 0.72, layoutY: 0.12, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#e98222", highlightColor: "#ffc276", darkColor: "#82400c" },
      { type: "target", number: 6, layoutX: 0.72, layoutY: 0.88, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#29944d", highlightColor: "#90e5a0", darkColor: "#124c2b" }
    ],
    obstacles: [
      { xRatio: 0.42, yRatio: 0.38, amplitudeRatio: 0.055, frequency: 0.58, phase: 0 },
      { xRatio: 0.58, yRatio: 0.62, amplitudeRatio: 0.055, frequency: 0.58, phase: Math.PI }
    ]
  },
  5: {
    title: "FINAL CHAMPIONSHIP",
    instructions:
      "Pocket all 10 targets in 0:50. You have 11 shots—thread precise banks through four moving hazards.",
    timerSeconds: 50,
    allowedShots: 11,
    targetBalls: [
      { type: "target", number: 1, layoutX: 0.92, layoutY: 0.12, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#f2c51c", highlightColor: "#fff177", darkColor: "#936d09" },
      { type: "target", number: 2, layoutX: 0.92, layoutY: 0.35, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#2466d2", highlightColor: "#80b7ff", darkColor: "#102d70" },
      { type: "target", number: 3, layoutX: 0.92, layoutY: 0.65, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#d8322f", highlightColor: "#ff9180", darkColor: "#741717" },
      { type: "target", number: 4, layoutX: 0.92, layoutY: 0.88, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#773eb5", highlightColor: "#c58cff", darkColor: "#35165d" },
      { type: "target", number: 5, layoutX: 0.76, layoutY: 0.22, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#e98222", highlightColor: "#ffc276", darkColor: "#82400c" },
      { type: "target", number: 6, layoutX: 0.76, layoutY: 0.50, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#29944d", highlightColor: "#90e5a0", darkColor: "#124c2b" },
      { type: "target", number: 7, layoutX: 0.76, layoutY: 0.78, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#8f2638", highlightColor: "#e77b8c", darkColor: "#48111c" },
      { type: "target", number: 8, layoutX: 0.62, layoutY: 0.14, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#202323", highlightColor: "#777d7a", darkColor: "#050606" },
      { type: "target", number: 9, layoutX: 0.62, layoutY: 0.50, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#d8322f", highlightColor: "#ff9180", darkColor: "#741717" },
      { type: "target", number: 10, layoutX: 0.62, layoutY: 0.86, x: 0, y: 0, vx: 0, vy: 0, radius: 0, baseColor: "#f2c51c", highlightColor: "#fff177", darkColor: "#936d09" }
    ],
    obstacles: [
      { xRatio: 0.34, yRatio: 0.34, amplitudeRatio: 0.04, frequency: 0.7, phase: 0 },
      { xRatio: 0.46, yRatio: 0.52, amplitudeRatio: 0.04, frequency: 0.62, phase: Math.PI },
      { xRatio: 0.48, yRatio: 0.72, amplitudeRatio: 0.035, frequency: 0.76, phase: Math.PI / 2 },
      { xRatio: 0.56, yRatio: 0.3, amplitudeRatio: 0.035, frequency: 0.68, phase: Math.PI * 1.5 }
    ]
  }
};
const balls = [
  { ...cueBallTemplate },
  ...LEVEL_CONFIGS[1].targetBalls.map((ball) => ({ ...ball }))
];
let remainingSeconds = LEVEL_CONFIGS[1].timerSeconds;
let totalTargetCount = LEVEL_CONFIGS[1].targetBalls.length;
const obstacles = [];
let obstacleElapsedSeconds = 0;
const LEVEL2_UNLOCK_STORAGE_KEY = "g0224-billiards-bank-level-2-unlocked";
const LEVEL3_UNLOCK_STORAGE_KEY = "g0224-billiards-bank-level-3-unlocked";
const LEVEL4_UNLOCK_STORAGE_KEY = "g0224-billiards-bank-level-4-unlocked";
const LEVEL5_UNLOCK_STORAGE_KEY = "g0224-billiards-bank-level-5-unlocked";
let level2Unlocked = readLevelTwoUnlock();
let level3Unlocked = readLevelThreeUnlock();
let level4Unlocked = readLevelFourUnlock();
let level5Unlocked = readLevelFiveUnlock();
const LEVEL5_COMPLETED_STORAGE_KEY = "g0224-billiards-bank-level-5-completed";
let level5Completed = readLevelFiveCompletion();
const levelSelectionButtons = [
  { level: 1, button: playLevelOneButton },
  { level: 2, button: playLevelTwoButton },
  { level: 3, button: playLevelThreeButton },
  { level: 4, button: playLevelFourButton },
  { level: 5, button: playLevelFiveButton }
].map((item) => ({
  ...item,
  label: item.button.querySelector("span")
}));
const POINTS_PER_TARGET = 100;
let score = 0;
let targetsPocketed = 0;
let shotsRemaining = 0;

function getAudioContext() {
  if (typeof window.AudioContext !== "function") {
    return null;
  }

  if (!audioContext) {
    audioContext = new window.AudioContext();
  }

  return audioContext;
}

async function activateAudio() {
  const activeAudioContext = getAudioContext();
  if (!activeAudioContext) {
    return null;
  }

  if (activeAudioContext.state === "suspended") {
    await activeAudioContext.resume();
  }
  return activeAudioContext;
}

function resumeGameAudio() {
  void activateAudio().catch((error) => {
    console.warn("Unable to activate game audio.", error);
  });
}

function updateMusicButton() {
  musicButton.textContent = musicEnabled ? "MUSIC ON" : "MUSIC OFF";
  musicButton.setAttribute("aria-pressed", String(musicEnabled));
  musicButton.setAttribute(
    "aria-label",
    musicEnabled ? "Turn background music off" : "Turn background music on"
  );
}

function playAudioTone(frequency, duration, volume, type) {
  if (!audioContext || audioContext.state !== "running") {
    return;
  }

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const startTime = audioContext.currentTime;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration);
}

function playCollisionSound() {
  const now = performance.now();
  if (now - lastCollisionSoundTime < 85) {
    return;
  }

  lastCollisionSoundTime = now;
  playAudioTone(145, 0.06, 0.045, "triangle");
}

function playPocketSound() {
  playAudioTone(590, 0.12, 0.055, "sine");
  window.setTimeout(() => playAudioTone(780, 0.14, 0.04, "sine"), 75);
}

function playMusicNote() {
  if (!musicEnabled) {
    return;
  }

  const frequency =
    MUSIC_NOTE_FREQUENCIES[musicNoteIndex % MUSIC_NOTE_FREQUENCIES.length];
  musicNoteIndex += 1;
  playAudioTone(frequency, 0.7, 0.016, "sine");
}

function toggleMusic() {
  if (musicEnabled) {
    musicEnabled = false;
    musicActivationId += 1;
    window.clearInterval(musicIntervalId);
    musicIntervalId = null;
    updateMusicButton();
    return;
  }

  musicEnabled = true;
  const activationId = musicActivationId + 1;
  musicActivationId = activationId;
  updateMusicButton();
  void activateAudio()
    .then((activeAudioContext) => {
      if (
        !activeAudioContext ||
        !musicEnabled ||
        activationId !== musicActivationId
      ) {
        return;
      }

      window.clearInterval(musicIntervalId);
      playMusicNote();
      musicIntervalId = window.setInterval(
        playMusicNote,
        MUSIC_NOTE_INTERVAL_MS
      );
    })
    .catch((error) => {
      if (activationId !== musicActivationId) {
        return;
      }

      musicEnabled = false;
      updateMusicButton();
      console.warn("Unable to start background music.", error);
    });
}

function initializeAudioControls() {
  if (typeof window.AudioContext !== "function") {
    musicButton.disabled = true;
    musicButton.textContent = "AUDIO N/A";
    musicButton.setAttribute("aria-label", "Audio is not supported");
    console.warn("Web Audio API is not supported; audio controls are disabled.");
    return;
  }

  updateMusicButton();
}

function readLevelTwoUnlock() {
  try {
    return window.localStorage.getItem(LEVEL2_UNLOCK_STORAGE_KEY) === "true";
  } catch (error) {
    console.warn("Unable to read the Level 2 unlock state from storage.", error);
    return false;
  }
}

function readLevelThreeUnlock() {
  try {
    return window.localStorage.getItem(LEVEL3_UNLOCK_STORAGE_KEY) === "true";
  } catch (error) {
    console.warn("Unable to read the Level 3 unlock state from storage.", error);
    return false;
  }
}

function readLevelFourUnlock() {
  try {
    return window.localStorage.getItem(LEVEL4_UNLOCK_STORAGE_KEY) === "true";
  } catch (error) {
    console.warn("Unable to read the Level 4 unlock state from storage.", error);
    return false;
  }
}

function readLevelFiveUnlock() {
  try {
    return window.localStorage.getItem(LEVEL5_UNLOCK_STORAGE_KEY) === "true";
  } catch (error) {
    console.warn("Unable to read the Level 5 unlock state from storage.", error);
    return false;
  }
}

function readLevelFiveCompletion() {
  try {
    return window.localStorage.getItem(LEVEL5_COMPLETED_STORAGE_KEY) === "true";
  } catch (error) {
    console.warn("Unable to read the Level 5 completion state from storage.", error);
    return false;
  }
}

function unlockLevelTwo() {
  if (level2Unlocked) {
    return;
  }

  level2Unlocked = true;
  try {
    window.localStorage.setItem(LEVEL2_UNLOCK_STORAGE_KEY, "true");
  } catch (error) {
    console.warn("Unable to save the Level 2 unlock state.", error);
  }
}

function unlockLevelThree() {
  if (level3Unlocked) {
    return;
  }

  level3Unlocked = true;
  try {
    window.localStorage.setItem(LEVEL3_UNLOCK_STORAGE_KEY, "true");
  } catch (error) {
    console.warn("Unable to save the Level 3 unlock state.", error);
  }
}

function unlockLevelFour() {
  if (level4Unlocked) {
    return;
  }

  level4Unlocked = true;
  try {
    window.localStorage.setItem(LEVEL4_UNLOCK_STORAGE_KEY, "true");
  } catch (error) {
    console.warn("Unable to save the Level 4 unlock state.", error);
  }
}

function unlockLevelFive() {
  if (level5Unlocked) {
    return;
  }

  level5Unlocked = true;
  try {
    window.localStorage.setItem(LEVEL5_UNLOCK_STORAGE_KEY, "true");
  } catch (error) {
    console.warn("Unable to save the Level 5 unlock state.", error);
  }
}

function markLevelFiveCompleted() {
  if (level5Completed) {
    return;
  }

  level5Completed = true;
  try {
    window.localStorage.setItem(LEVEL5_COMPLETED_STORAGE_KEY, "true");
  } catch (error) {
    console.warn("Unable to save the Level 5 completion state.", error);
  }
}

function updateLevelSelection() {
  const unlockedLevels = [
    true,
    level2Unlocked,
    level3Unlocked,
    level4Unlocked,
    level5Unlocked
  ];
  const completedLevels = [
    level2Unlocked,
    level3Unlocked,
    level4Unlocked,
    level5Unlocked,
    level5Completed
  ];

  for (const { level, button, label } of levelSelectionButtons) {
    const completed = completedLevels[level - 1];
    const unlocked = unlockedLevels[level - 1];
    const status = !unlocked ? "LOCKED" : completed ? "COMPLETED" : "UNLOCKED";
    const selected = currentLevel === level;
    label.textContent = `LEVEL ${level} · ${status}`;
    button.disabled = !unlocked;
    button.classList.toggle("is-completed", completed);
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
    button.setAttribute(
      "aria-label",
      `Level ${level}, ${status.toLowerCase()}${selected ? ", selected" : ""}`
    );
  }
}

function resizeCanvas() {
  const previousPlayArea = ballsInitialized ? getPlayArea() : null;
  const rect = canvas.getBoundingClientRect();
  const devicePixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  canvasWidth = Math.max(1, Math.floor(rect.width));
  canvasHeight = Math.max(1, Math.floor(rect.height));

  canvas.width = Math.floor(canvasWidth * devicePixelRatio);
  canvas.height = Math.floor(canvasHeight * devicePixelRatio);
  context.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);

  if (previousPlayArea) {
    resizeBalls(previousPlayArea, getPlayArea());
  } else {
    layoutBalls();
    ballsInitialized = true;
  }

  updateMovingObstacles(obstacleElapsedSeconds);
}

function drawBackground() {
  context.clearRect(0, 0, canvasWidth, canvasHeight);
  const backgroundGradient = context.createRadialGradient(
    canvasWidth * 0.5,
    canvasHeight * 0.42,
    20,
    canvasWidth * 0.5,
    canvasHeight * 0.5,
    Math.max(canvasWidth, canvasHeight) * 0.72
  );
  backgroundGradient.addColorStop(0, "#183f30");
  backgroundGradient.addColorStop(1, "#092218");
  context.fillStyle = backgroundGradient;
  context.fillRect(0, 0, canvasWidth, canvasHeight);
}

function roundedRect(x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
}

function getTableLayout() {
  const sidePadding = Math.max(24, canvasWidth * 0.075);
  const verticalPadding = Math.max(18, canvasHeight * 0.09);
  let tableWidth = canvasWidth - sidePadding * 2;
  let tableHeight = canvasHeight - verticalPadding * 2;

  if (tableWidth / tableHeight > 1.75) {
    tableWidth = tableHeight * 1.75;
  } else {
    tableHeight = tableWidth / 1.75;
  }

  return {
    x: (canvasWidth - tableWidth) / 2,
    y: (canvasHeight - tableHeight) / 2,
    width: tableWidth,
    height: tableHeight
  };
}

function drawFrame() {
  const table = getTableLayout();
  const outerRadius = Math.max(12, Math.min(24, table.height * 0.07));
  const railWidth = Math.max(14, Math.min(34, table.width * 0.038));
  const cushionWidth = railWidth * 0.46;
  const innerX = table.x + railWidth;
  const innerY = table.y + railWidth;
  const innerWidth = table.width - railWidth * 2;
  const innerHeight = table.height - railWidth * 2;

  context.save();
  context.shadowColor = "rgba(0, 0, 0, 0.58)";
  context.shadowBlur = Math.max(14, table.height * 0.08);
  context.shadowOffsetY = Math.max(8, table.height * 0.035);
  roundedRect(table.x, table.y, table.width, table.height, outerRadius);
  context.fillStyle = "#351e13";
  context.fill();
  context.restore();

  context.save();
  const woodGradient = context.createLinearGradient(table.x, table.y, table.x + table.width, table.y);
  woodGradient.addColorStop(0, "#2a1710");
  woodGradient.addColorStop(0.18, "#70462c");
  woodGradient.addColorStop(0.5, "#4d2d1d");
  woodGradient.addColorStop(0.82, "#70462c");
  woodGradient.addColorStop(1, "#28150e");
  roundedRect(table.x + 4, table.y + 4, table.width - 8, table.height - 8, outerRadius - 3);
  context.fillStyle = woodGradient;
  context.fill();

  context.globalAlpha = 0.22;
  context.strokeStyle = "#d09a64";
  context.lineWidth = 1;
  for (let offset = 12; offset < table.height - 8; offset += 13) {
    context.beginPath();
    context.moveTo(table.x + 7, table.y + offset);
    context.bezierCurveTo(
      table.x + table.width * 0.3,
      table.y + offset + 3,
      table.x + table.width * 0.68,
      table.y + offset - 3,
      table.x + table.width - 7,
      table.y + offset
    );
    context.stroke();
  }
  context.restore();

  const railInset = 9;
  context.save();
  roundedRect(
    table.x + railInset,
    table.y + railInset,
    table.width - railInset * 2,
    table.height - railInset * 2,
    outerRadius - 5
  );
  context.fillStyle = "#102b20";
  context.fill();

  const feltGradient = context.createRadialGradient(
    table.x + table.width * 0.48,
    table.y + table.height * 0.38,
    10,
    table.x + table.width * 0.5,
    table.y + table.height * 0.5,
    Math.max(innerWidth, innerHeight)
  );
  feltGradient.addColorStop(0, "#197a50");
  feltGradient.addColorStop(0.62, "#0d603e");
  feltGradient.addColorStop(1, "#083d2b");

  roundedRect(innerX, innerY, innerWidth, innerHeight, outerRadius * 0.38);
  context.fillStyle = feltGradient;
  context.fill();

  context.beginPath();
  context.rect(innerX, innerY, innerWidth, innerHeight);
  context.clip();
  context.globalAlpha = 0.09;
  context.fillStyle = "#dff1dc";
  for (let y = innerY - 20; y < innerY + innerHeight + 20; y += 5) {
    context.fillRect(innerX, y, innerWidth, 0.65);
  }
  context.globalAlpha = 0.035;
  context.fillStyle = "#061c12";
  for (let x = innerX - 20; x < innerX + innerWidth + 20; x += 7) {
    context.fillRect(x, innerY, 0.55, innerHeight);
  }
  context.restore();

  context.save();
  context.fillStyle = "rgba(3, 25, 18, 0.9)";
  context.fillRect(innerX + cushionWidth * 0.18, innerY, innerWidth - cushionWidth * 0.36, cushionWidth);
  context.fillRect(innerX + cushionWidth * 0.18, innerY + innerHeight - cushionWidth, innerWidth - cushionWidth * 0.36, cushionWidth);
  context.fillRect(innerX, innerY + cushionWidth * 0.18, cushionWidth, innerHeight - cushionWidth * 0.36);
  context.fillRect(innerX + innerWidth - cushionWidth, innerY + cushionWidth * 0.18, cushionWidth, innerHeight - cushionWidth * 0.36);
  context.strokeStyle = "rgba(215, 189, 114, 0.42)";
  context.lineWidth = 1;
  context.strokeRect(innerX + 1, innerY + 1, innerWidth - 2, innerHeight - 2);
  context.restore();

  const pocketGeometry = getPocketGeometry();
  for (const { x, y } of pocketGeometry.positions) {
    context.save();
    context.shadowColor = "rgba(0, 0, 0, 0.9)";
    context.shadowBlur = pocketGeometry.radius * 0.7;
    const pocketGradient = context.createRadialGradient(
      x - pocketGeometry.radius * 0.25,
      y - pocketGeometry.radius * 0.25,
      1,
      x,
      y,
      pocketGeometry.radius
    );
    pocketGradient.addColorStop(0, "#000");
    pocketGradient.addColorStop(0.72, "#020806");
    pocketGradient.addColorStop(1, "#1d1710");
    context.beginPath();
    context.arc(x, y, pocketGeometry.radius, 0, Math.PI * 2);
    context.fillStyle = pocketGradient;
    context.fill();
    context.lineWidth = Math.max(2, pocketGeometry.radius * 0.12);
    context.strokeStyle = "#8f7951";
    context.stroke();
    context.restore();
  }
}

function getPlayArea() {
  const table = getTableLayout();
  const railWidth = Math.max(14, Math.min(34, table.width * 0.038));
  const cushionWidth = railWidth * 0.46;
  const innerX = table.x + railWidth;
  const innerY = table.y + railWidth;
  const innerWidth = table.width - railWidth * 2;
  const innerHeight = table.height - railWidth * 2;

  return {
    x: innerX + cushionWidth,
    y: innerY + cushionWidth,
    width: innerWidth - cushionWidth * 2,
    height: innerHeight - cushionWidth * 2
  };
}

function getPocketGeometry() {
  const table = getTableLayout();
  const playArea = getPlayArea();
  const radius = Math.max(10, Math.min(21, table.width * 0.019));

  return {
    radius,
    openingHalfWidth: radius * 1.15,
    captureRadius: radius * 1.25,
    positions: [
      { x: playArea.x, y: playArea.y },
      { x: playArea.x + playArea.width / 2, y: playArea.y },
      { x: playArea.x + playArea.width, y: playArea.y },
      { x: playArea.x, y: playArea.y + playArea.height },
      { x: playArea.x + playArea.width / 2, y: playArea.y + playArea.height },
      { x: playArea.x + playArea.width, y: playArea.y + playArea.height }
    ],
    playArea
  };
}

function layoutBalls() {
  const playArea = getPlayArea();
  const radius = getBallRadius(playArea);
  const rackStartX = playArea.x + playArea.width * 0.66;
  const rackCenterY = playArea.y + playArea.height * 0.5;
  const rackSpacing = radius * 2.08;
  const minX = playArea.x + radius * 2.1;
  const maxX = playArea.x + playArea.width - radius * 2.1;
  const minY = playArea.y + radius * 2.1;
  const maxY = playArea.y + playArea.height - radius * 2.1;

  for (const ball of balls) {
    ball.radius = radius;
    if (ball.type === "cue") {
      ball.x = playArea.x + playArea.width * 0.25;
      ball.y = rackCenterY;
    } else if (Number.isFinite(ball.layoutX) && Number.isFinite(ball.layoutY)) {
      ball.x = playArea.x + ball.layoutX * playArea.width;
      ball.y = playArea.y + ball.layoutY * playArea.height;
    } else {
      ball.x = rackStartX + ball.rackColumn * rackSpacing;
      ball.y = rackCenterY + (ball.rackRow - ball.rackColumn / 2) * rackSpacing;
    }

    ball.x = Math.max(minX, Math.min(maxX, ball.x));
    ball.y = Math.max(minY, Math.min(maxY, ball.y));
    ball.vx = 0;
    ball.vy = 0;
  }
}

function getBallRadius(playArea) {
  return Math.max(5, Math.min(18, playArea.height * 0.042, playArea.width * 0.022));
}

function resetMovingObstacles() {
  const obstacleSetup = LEVEL_CONFIGS[currentLevel].obstacles;
  obstacles.splice(
    0,
    obstacles.length,
    ...obstacleSetup.map((obstacle) => ({
      ...obstacle,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      radius: balls[0].radius * 1.55
    }))
  );
  obstacleElapsedSeconds = 0;
  updateMovingObstacles(0);
}

function updateMovingObstacles(elapsedSeconds) {
  if (obstacles.length === 0) {
    return;
  }

  const playArea = getPlayArea();
  for (const obstacle of obstacles) {
    const phase = elapsedSeconds * obstacle.frequency + obstacle.phase;
    obstacle.x = playArea.x + playArea.width * obstacle.xRatio;
    obstacle.y =
      playArea.y +
      playArea.height *
        (obstacle.yRatio + Math.sin(phase) * obstacle.amplitudeRatio);
    obstacle.vx = 0;
    obstacle.vy =
      playArea.height *
      obstacle.amplitudeRatio *
      obstacle.frequency *
      Math.cos(phase);
  }
}

function resizeBalls(previousPlayArea, nextPlayArea) {
  const scaleX = nextPlayArea.width / previousPlayArea.width;
  const scaleY = nextPlayArea.height / previousPlayArea.height;
  const radius = getBallRadius(nextPlayArea);

  for (const ball of balls) {
    const relativeX = (ball.x - previousPlayArea.x) / previousPlayArea.width;
    const relativeY = (ball.y - previousPlayArea.y) / previousPlayArea.height;
    ball.x = nextPlayArea.x + relativeX * nextPlayArea.width;
    ball.y = nextPlayArea.y + relativeY * nextPlayArea.height;
    ball.vx *= scaleX;
    ball.vy *= scaleY;
    ball.radius = radius;
    constrainBall(ball, nextPlayArea, false);
  }
}

function isPocketMouth(ball, wall, pocketGeometry) {
  if (ball.type !== "target" || !pocketGeometry) {
    return false;
  }

  const openingHalfWidth = Math.max(
    pocketGeometry.openingHalfWidth,
    ball.radius * 1.2
  );
  return pocketGeometry.positions.some((pocket) => {
    const isMatchingWall =
      (wall === "left" && Math.abs(pocket.x - pocketGeometry.playArea.x) < 0.1) ||
      (wall === "right" && Math.abs(pocket.x - (pocketGeometry.playArea.x + pocketGeometry.playArea.width)) < 0.1) ||
      (wall === "top" && Math.abs(pocket.y - pocketGeometry.playArea.y) < 0.1) ||
      (wall === "bottom" && Math.abs(pocket.y - (pocketGeometry.playArea.y + pocketGeometry.playArea.height)) < 0.1);
    const alongWallDistance =
      wall === "left" || wall === "right"
        ? Math.abs(ball.y - pocket.y)
        : Math.abs(ball.x - pocket.x);
    return isMatchingWall && alongWallDistance <= openingHalfWidth;
  });
}

function isTargetPocketed(ball, pocketGeometry) {
  if (ball.type !== "target") {
    return false;
  }

  const { playArea, positions } = pocketGeometry;
  const captureRadius = Math.max(pocketGeometry.captureRadius, ball.radius * 1.55);
  const openingHalfWidth = Math.max(
    pocketGeometry.openingHalfWidth,
    ball.radius * 1.2
  );
  const captureRadiusSquared = captureRadius * captureRadius;
  const crossedPocketMouth = (pocket, wall) => {
    const isMatchingWall =
      (wall === "left" && Math.abs(pocket.x - playArea.x) < 0.1) ||
      (wall === "right" && Math.abs(pocket.x - (playArea.x + playArea.width)) < 0.1) ||
      (wall === "top" && Math.abs(pocket.y - playArea.y) < 0.1) ||
      (wall === "bottom" && Math.abs(pocket.y - (playArea.y + playArea.height)) < 0.1);
    const crossedEdge =
      (wall === "left" && ball.x < playArea.x) ||
      (wall === "right" && ball.x > playArea.x + playArea.width) ||
      (wall === "top" && ball.y < playArea.y) ||
      (wall === "bottom" && ball.y > playArea.y + playArea.height);
    const alongWallDistance =
      wall === "left" || wall === "right"
        ? Math.abs(ball.y - pocket.y)
        : Math.abs(ball.x - pocket.x);
    return isMatchingWall && crossedEdge && alongWallDistance <= openingHalfWidth;
  };

  return positions.some((pocket) => {
    const dx = ball.x - pocket.x;
    const dy = ball.y - pocket.y;
    if (dx * dx + dy * dy <= captureRadiusSquared) {
      return true;
    }

    return (
      crossedPocketMouth(pocket, "left") ||
      crossedPocketMouth(pocket, "right") ||
      crossedPocketMouth(pocket, "top") ||
      crossedPocketMouth(pocket, "bottom")
    );
  });
}

function awardTargetPoints(ball) {
  if (ball.type !== "target") {
    return;
  }

  playPocketSound();
  score += POINTS_PER_TARGET;
  targetsPocketed += 1;
  scoreDisplay.textContent = String(score).padStart(4, "0");
  targetCounter.textContent = String(Math.max(0, totalTargetCount - targetsPocketed));

  if (targetsPocketed >= totalTargetCount && gameState === "PLAYING") {
    if (currentLevel === 1) {
      unlockLevelTwo();
    } else if (currentLevel === 2) {
      unlockLevelThree();
    } else if (currentLevel === 3) {
      unlockLevelFour();
    } else if (currentLevel === 4) {
      unlockLevelFive();
    } else if (currentLevel === 5) {
      markLevelFiveCompleted();
    }
    finishGame("WIN");
  }
}

function constrainBall(ball, playArea, reflect, pocketGeometry) {
  const left = playArea.x + ball.radius;
  const right = playArea.x + playArea.width - ball.radius;
  const top = playArea.y + ball.radius;
  const bottom = playArea.y + playArea.height - ball.radius;

  if (ball.x < left) {
    if (!isPocketMouth(ball, "left", pocketGeometry)) {
      ball.x = left;
      if (reflect && ball.vx < 0) {
        ball.vx = -ball.vx * CUSHION_RESTITUTION;
        playCollisionSound();
      }
    }
  } else if (ball.x > right) {
    if (!isPocketMouth(ball, "right", pocketGeometry)) {
      ball.x = right;
      if (reflect && ball.vx > 0) {
        ball.vx = -ball.vx * CUSHION_RESTITUTION;
        playCollisionSound();
      }
    }
  }

  if (ball.y < top) {
    if (!isPocketMouth(ball, "top", pocketGeometry)) {
      ball.y = top;
      if (reflect && ball.vy < 0) {
        ball.vy = -ball.vy * CUSHION_RESTITUTION;
        playCollisionSound();
      }
    }
  } else if (ball.y > bottom) {
    if (!isPocketMouth(ball, "bottom", pocketGeometry)) {
      ball.y = bottom;
      if (reflect && ball.vy > 0) {
        ball.vy = -ball.vy * CUSHION_RESTITUTION;
        playCollisionSound();
      }
    }
  }
}

function resolveBallCollisions() {
  for (let firstIndex = 0; firstIndex < balls.length; firstIndex += 1) {
    const first = balls[firstIndex];
    for (let secondIndex = firstIndex + 1; secondIndex < balls.length; secondIndex += 1) {
      const second = balls[secondIndex];
      let dx = second.x - first.x;
      let dy = second.y - first.y;
      const minimumDistance = first.radius + second.radius;
      const distanceSquared = dx * dx + dy * dy;

      if (distanceSquared >= minimumDistance * minimumDistance) {
        continue;
      }

      const distance = Math.sqrt(distanceSquared);
      const normalX = distance < 0.0001 ? 1 : dx / distance;
      const normalY = distance < 0.0001 ? 0 : dy / distance;
      const firstInverseMass = 1 / (first.radius * first.radius);
      const secondInverseMass = 1 / (second.radius * second.radius);
      const inverseMassSum = firstInverseMass + secondInverseMass;
      const overlap = minimumDistance - distance;

      first.x -= normalX * overlap * (firstInverseMass / inverseMassSum);
      first.y -= normalY * overlap * (firstInverseMass / inverseMassSum);
      second.x += normalX * overlap * (secondInverseMass / inverseMassSum);
      second.y += normalY * overlap * (secondInverseMass / inverseMassSum);

      const relativeVelocityX = second.vx - first.vx;
      const relativeVelocityY = second.vy - first.vy;
      const speedAlongNormal = relativeVelocityX * normalX + relativeVelocityY * normalY;

      if (speedAlongNormal < 0) {
        playCollisionSound();
        const impulse = -(1 + BALL_RESTITUTION) * speedAlongNormal / inverseMassSum;
        first.vx -= impulse * firstInverseMass * normalX;
        first.vy -= impulse * firstInverseMass * normalY;
        second.vx += impulse * secondInverseMass * normalX;
        second.vy += impulse * secondInverseMass * normalY;
      }
    }
  }
}

function resolveObstacleCollisions() {
  for (const ball of balls) {
    for (const obstacle of obstacles) {
      const offsetX = ball.x - obstacle.x;
      const offsetY = ball.y - obstacle.y;
      const minimumDistance = ball.radius + obstacle.radius;
      const distanceSquared = offsetX * offsetX + offsetY * offsetY;
      if (distanceSquared >= minimumDistance * minimumDistance) {
        continue;
      }

      const distance = Math.sqrt(distanceSquared);
      let normalX;
      let normalY;
      if (distance < 0.0001) {
        const obstacleSpeed = Math.hypot(obstacle.vx, obstacle.vy);
        normalX = obstacleSpeed > 0 ? -obstacle.vx / obstacleSpeed : 1;
        normalY = obstacleSpeed > 0 ? -obstacle.vy / obstacleSpeed : 0;
      } else {
        normalX = offsetX / distance;
        normalY = offsetY / distance;
      }

      const overlap = minimumDistance - distance;
      ball.x += normalX * overlap;
      ball.y += normalY * overlap;

      const relativeNormalSpeed =
        (ball.vx - obstacle.vx) * normalX +
        (ball.vy - obstacle.vy) * normalY;
      if (relativeNormalSpeed < 0) {
        playCollisionSound();
        const impulse = -(1 + OBSTACLE_RESTITUTION) * relativeNormalSpeed;
        ball.vx += impulse * normalX;
        ball.vy += impulse * normalY;
      }
    }
  }
}

function updatePhysics(deltaSeconds) {
  if (deltaSeconds <= 0) {
    return;
  }

  const obstacleStartTime = obstacleElapsedSeconds;
  if (obstacles.length > 0) {
    obstacleElapsedSeconds += deltaSeconds;
  }

  const playArea = getPlayArea();
  const pocketGeometry = getPocketGeometry();
  const fastestBall = balls.reduce(
    (fastest, ball) => Math.max(fastest, Math.hypot(ball.vx, ball.vy)),
    0
  );
  const smallestRadius = Math.min(...balls.map((ball) => ball.radius));
  const substepCount = Math.max(
    1,
    Math.min(20, Math.ceil((fastestBall * deltaSeconds) / (smallestRadius * 0.45)))
  );
  const stepSeconds = deltaSeconds / substepCount;

  for (let step = 0; step < substepCount; step += 1) {
    if (obstacles.length > 0) {
      updateMovingObstacles(obstacleStartTime + stepSeconds * (step + 1));
    }

    for (let ballIndex = balls.length - 1; ballIndex >= 0; ballIndex -= 1) {
      const ball = balls[ballIndex];
      ball.x += ball.vx * stepSeconds;
      ball.y += ball.vy * stepSeconds;

      if (isTargetPocketed(ball, pocketGeometry)) {
        balls.splice(ballIndex, 1);
        awardTargetPoints(ball);
        if (gameState !== "PLAYING") {
          return;
        }
        continue;
      }

      constrainBall(ball, playArea, true, pocketGeometry);
    }

    resolveBallCollisions();
    resolveObstacleCollisions();

    for (const ball of balls) {
      constrainBall(ball, playArea, true, pocketGeometry);
      const speed = Math.hypot(ball.vx, ball.vy);
      if (speed <= STOP_SPEED || speed <= ROLLING_FRICTION * stepSeconds) {
        ball.vx = 0;
        ball.vy = 0;
        continue;
      }

      const nextSpeed = speed - ROLLING_FRICTION * stepSeconds;
      const frictionScale = nextSpeed / speed;
      ball.vx *= frictionScale;
      ball.vy *= frictionScale;
    }
  }
}

function updateAim(event) {
  if (gameState !== "PLAYING") {
    return;
  }

  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) {
    return;
  }

  const playArea = getPlayArea();
  const cueBall = balls[0];
  const pointerX = (event.clientX - rect.left) * (canvasWidth / rect.width);
  const pointerY = (event.clientY - rect.top) * (canvasHeight / rect.height);
  const boundedX = Math.max(
    playArea.x + cueBall.radius,
    Math.min(playArea.x + playArea.width - cueBall.radius, pointerX)
  );
  const boundedY = Math.max(
    playArea.y + cueBall.radius,
    Math.min(playArea.y + playArea.height - cueBall.radius, pointerY)
  );
  const offsetX = boundedX - cueBall.x;
  const offsetY = boundedY - cueBall.y;
  const distance = Math.hypot(offsetX, offsetY);

  if (distance < cueBall.radius * 1.5) {
    return;
  }

  aimState.targetAngle = Math.atan2(offsetY, offsetX);
  aimState.pointerDistance = distance;
  if (!aimState.active) {
    aimState.angle = aimState.targetAngle;
  }
  aimState.active = true;
}

function areBallsMoving() {
  return balls.some((ball) => Math.hypot(ball.vx, ball.vy) > STOP_SPEED);
}

function setShotPower(power) {
  shotPower = Math.max(0, Math.min(1, power));
  const percentage = Math.round(shotPower * 100);
  powerValue.textContent = `${percentage}%`;
  powerFill.style.width = `${percentage}%`;
  powerMeter.setAttribute("aria-valuenow", String(percentage));
}

function getPointerPosition(event) {
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) {
    return null;
  }

  return {
    x: (event.clientX - rect.left) * (canvasWidth / rect.width),
    y: (event.clientY - rect.top) * (canvasHeight / rect.height)
  };
}

function handlePointerMove(event) {
  if (!powerDragging) {
    updateAim(event);
    return;
  }

  const distance = Math.hypot(
    event.clientX - powerDragStartX,
    event.clientY - powerDragStartY
  );
  setShotPower(distance / MAX_POWER_DRAG);
}

function handlePointerDown(event) {
  if (event.button !== 0 || gameState !== "PLAYING" || powerDragging) {
    return;
  }

  if (LEVEL_CONFIGS[currentLevel].allowedShots && shotsRemaining <= 0) {
    finishGame("GAME OVER");
    return;
  }

  if (areBallsMoving()) {
    powerHint.textContent = "Balls are moving - wait before shooting";
    return;
  }

  const pointer = getPointerPosition(event);
  const playArea = getPlayArea();
  if (
    !pointer ||
    pointer.x < playArea.x ||
    pointer.x > playArea.x + playArea.width ||
    pointer.y < playArea.y ||
    pointer.y > playArea.y + playArea.height
  ) {
    return;
  }

  updateAim(event);
  if (!aimState.active) {
    return;
  }

  aimState.angle = aimState.targetAngle;
  powerDragging = true;
  hasShot = false;
  powerDragStartX = event.clientX;
  powerDragStartY = event.clientY;
  setShotPower(0);
  powerHint.textContent = "Drag farther to increase shot power";
  canvas.setPointerCapture(event.pointerId);
  event.preventDefault();
}

function handlePointerUp(event) {
  if (!powerDragging) {
    return;
  }

  handlePointerMove(event);
  powerDragging = false;

  if (shotPower >= MIN_SHOT_POWER && !areBallsMoving()) {
    const cueBall = balls[0];
    cueBall.vx = Math.cos(aimState.angle) * MAX_SHOT_SPEED * shotPower;
    cueBall.vy = Math.sin(aimState.angle) * MAX_SHOT_SPEED * shotPower;
    aimState.active = false;
    hasShot = true;
    if (LEVEL_CONFIGS[currentLevel].allowedShots) {
      shotsRemaining -= 1;
      updateShotsDisplay();
    }
  } else {
    setShotPower(0);
  }

  powerDragStartX = 0;
  powerDragStartY = 0;
}

function handlePointerCancel() {
  if (!powerDragging) {
    return;
  }

  powerDragging = false;
  setShotPower(0);
  powerHint.textContent = "Shot cancelled";
  powerDragStartX = 0;
  powerDragStartY = 0;
}

function updateAimSmoothing(deltaSeconds) {
  if (!aimState.active || deltaSeconds <= 0) {
    return;
  }

  const angleDifference = Math.atan2(
    Math.sin(aimState.targetAngle - aimState.angle),
    Math.cos(aimState.targetAngle - aimState.angle)
  );
  aimState.angle += angleDifference * (1 - Math.exp(-16 * deltaSeconds));
}

function getAimBoundaryDistance(cueBall, playArea, directionX, directionY) {
  const left = playArea.x + cueBall.radius;
  const right = playArea.x + playArea.width - cueBall.radius;
  const top = playArea.y + cueBall.radius;
  const bottom = playArea.y + playArea.height - cueBall.radius;
  let distanceToBoundary = Infinity;

  if (directionX > 0) {
    distanceToBoundary = Math.min(distanceToBoundary, (right - cueBall.x) / directionX);
  } else if (directionX < 0) {
    distanceToBoundary = Math.min(distanceToBoundary, (left - cueBall.x) / directionX);
  }

  if (directionY > 0) {
    distanceToBoundary = Math.min(distanceToBoundary, (bottom - cueBall.y) / directionY);
  } else if (directionY < 0) {
    distanceToBoundary = Math.min(distanceToBoundary, (top - cueBall.y) / directionY);
  }

  return Math.max(0, distanceToBoundary);
}

function getAimEndpoint(cueBall, playArea, directionX, directionY) {
  let endpointDistance = getAimBoundaryDistance(
    cueBall,
    playArea,
    directionX,
    directionY
  );
  let hitBall = null;
  let hitObstacle = null;

  for (const ball of balls) {
    if (ball === cueBall) {
      continue;
    }

    const relativeX = ball.x - cueBall.x;
    const relativeY = ball.y - cueBall.y;
    const alongRay = relativeX * directionX + relativeY * directionY;
    if (alongRay <= 0 || alongRay >= endpointDistance + ball.radius + cueBall.radius) {
      continue;
    }

    const perpendicularSquared =
      relativeX * relativeX + relativeY * relativeY - alongRay * alongRay;
    const combinedRadius = ball.radius + cueBall.radius;
    if (perpendicularSquared > combinedRadius * combinedRadius) {
      continue;
    }

    const contactDistance = alongRay - Math.sqrt(
      combinedRadius * combinedRadius - perpendicularSquared
    );
    if (contactDistance > 0 && contactDistance < endpointDistance) {
      endpointDistance = contactDistance;
      hitBall = ball;
      hitObstacle = null;
    }
  }

  for (const obstacle of obstacles) {
    const relativeX = obstacle.x - cueBall.x;
    const relativeY = obstacle.y - cueBall.y;
    const alongRay = relativeX * directionX + relativeY * directionY;
    if (alongRay <= 0 || alongRay >= endpointDistance + obstacle.radius + cueBall.radius) {
      continue;
    }

    const perpendicularSquared =
      relativeX * relativeX + relativeY * relativeY - alongRay * alongRay;
    const combinedRadius = obstacle.radius + cueBall.radius;
    if (perpendicularSquared > combinedRadius * combinedRadius) {
      continue;
    }

    const contactDistance = alongRay - Math.sqrt(
      combinedRadius * combinedRadius - perpendicularSquared
    );
    if (contactDistance > 0 && contactDistance < endpointDistance) {
      endpointDistance = contactDistance;
      hitBall = null;
      hitObstacle = obstacle;
    }
  }

  return {
    x: cueBall.x + directionX * endpointDistance,
    y: cueBall.y + directionY * endpointDistance,
    hitBall,
    hitObstacle
  };
}

function drawAimGuideline() {
  if (gameState !== "PLAYING" || !aimState.active) {
    return;
  }

  const cueBall = balls[0];
  const playArea = getPlayArea();
  const directionX = Math.cos(aimState.angle);
  const directionY = Math.sin(aimState.angle);
  const endpoint = getAimEndpoint(cueBall, playArea, directionX, directionY);
  const startX = cueBall.x + directionX * cueBall.radius * 1.2;
  const startY = cueBall.y + directionY * cueBall.radius * 1.2;

  context.save();
  context.lineCap = "round";
  context.setLineDash([9, 7]);
  context.lineWidth = 2;
  context.strokeStyle = "rgba(255, 244, 194, 0.9)";
  context.shadowColor = "rgba(255, 223, 142, 0.55)";
  context.shadowBlur = 7;
  context.beginPath();
  context.moveTo(startX, startY);
  context.lineTo(endpoint.x, endpoint.y);
  context.stroke();
  context.setLineDash([]);

  context.beginPath();
  context.arc(cueBall.x, cueBall.y, cueBall.radius + 5, 0, Math.PI * 2);
  context.strokeStyle = "rgba(255, 244, 194, 0.58)";
  context.lineWidth = 1.5;
  context.stroke();

  context.beginPath();
  context.arc(
    endpoint.x,
    endpoint.y,
    endpoint.hitObstacle ? 6 : endpoint.hitBall ? 5 : 4,
    0,
    Math.PI * 2
  );
  context.fillStyle = endpoint.hitObstacle
    ? "#ed9a55"
    : endpoint.hitBall
      ? "#e5cb83"
      : "#f7f0d7";
  context.fill();
  context.strokeStyle = "rgba(10, 31, 22, 0.88)";
  context.lineWidth = 1.5;
  context.stroke();

  const pointerDistance = Math.min(
    aimState.pointerDistance,
    getAimBoundaryDistance(cueBall, playArea, directionX, directionY)
  );
  const pointerX = cueBall.x + directionX * pointerDistance;
  const pointerY = cueBall.y + directionY * pointerDistance;
  context.beginPath();
  context.arc(pointerX, pointerY, 8, 0, Math.PI * 2);
  context.strokeStyle = "rgba(255, 244, 194, 0.9)";
  context.lineWidth = 1.5;
  context.stroke();
  context.beginPath();
  context.moveTo(pointerX - 12, pointerY);
  context.lineTo(pointerX + 12, pointerY);
  context.moveTo(pointerX, pointerY - 12);
  context.lineTo(pointerX, pointerY + 12);
  context.stroke();
  context.restore();
}

function drawBall(ball) {
  const { x, y, radius } = ball;

  context.save();
  context.beginPath();
  context.ellipse(
    x + radius * 0.22,
    y + radius * 0.72,
    radius * 0.88,
    radius * 0.43,
    -0.12,
    0,
    Math.PI * 2
  );
  context.fillStyle = "rgba(0, 0, 0, 0.52)";
  context.shadowColor = "rgba(0, 0, 0, 0.48)";
  context.shadowBlur = radius * 0.6;
  context.fill();
  context.restore();

  const sphereGradient = context.createRadialGradient(
    x - radius * 0.38,
    y - radius * 0.46,
    radius * 0.04,
    x + radius * 0.12,
    y + radius * 0.14,
    radius * 1.18
  );
  sphereGradient.addColorStop(0, ball.highlightColor);
  sphereGradient.addColorStop(0.24, ball.baseColor);
  sphereGradient.addColorStop(0.76, ball.baseColor);
  sphereGradient.addColorStop(1, ball.darkColor);

  context.save();
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fillStyle = sphereGradient;
  context.fill();

  if (ball.stripe) {
    context.save();
    context.beginPath();
    context.arc(x, y, radius * 0.96, 0, Math.PI * 2);
    context.clip();
    context.fillStyle = "#f4f0e2";
    context.fillRect(x - radius, y - radius * 0.27, radius * 2, radius * 0.54);
    context.restore();
  }

  context.lineWidth = Math.max(0.8, radius * 0.075);
  context.strokeStyle = "rgba(255, 255, 255, 0.32)";
  context.stroke();

  context.beginPath();
  context.ellipse(
    x - radius * 0.32,
    y - radius * 0.47,
    radius * 0.3,
    radius * 0.14,
    -0.48,
    0,
    Math.PI * 2
  );
  context.fillStyle = "rgba(255, 255, 255, 0.72)";
  context.fill();

  if (ball.type === "target" && radius >= 8) {
    const spotRadius = radius * 0.34;
    context.beginPath();
    context.arc(x, y, spotRadius, 0, Math.PI * 2);
    context.fillStyle = "rgba(250, 248, 236, 0.94)";
    context.fill();
    context.fillStyle = "#20231f";
    context.font = `700 ${Math.max(7, radius * 0.52)}px Arial, sans-serif`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(String(ball.number), x, y + 0.5);
  }

  context.restore();
}

function drawMovingObstacles() {
  for (const obstacle of obstacles) {
    const gradient = context.createRadialGradient(
      obstacle.x - obstacle.radius * 0.35,
      obstacle.y - obstacle.radius * 0.42,
      obstacle.radius * 0.08,
      obstacle.x,
      obstacle.y,
      obstacle.radius
    );
    gradient.addColorStop(0, "#ffe4a3");
    gradient.addColorStop(0.3, "#e39a4e");
    gradient.addColorStop(1, "#633b21");

    context.save();
    context.shadowColor = "rgba(0, 0, 0, 0.65)";
    context.shadowBlur = obstacle.radius * 0.65;
    context.shadowOffsetY = obstacle.radius * 0.2;
    context.beginPath();
    context.arc(obstacle.x, obstacle.y, obstacle.radius, 0, Math.PI * 2);
    context.fillStyle = gradient;
    context.fill();
    context.lineWidth = Math.max(1.5, obstacle.radius * 0.1);
    context.strokeStyle = "rgba(255, 235, 181, 0.82)";
    context.stroke();

    context.beginPath();
    context.arc(
      obstacle.x,
      obstacle.y,
      obstacle.radius * 0.68,
      -Math.PI * 0.78,
      Math.PI * 0.78
    );
    context.lineWidth = Math.max(1, obstacle.radius * 0.08);
    context.strokeStyle = "rgba(86, 45, 22, 0.78)";
    context.stroke();
    context.restore();
  }
}

function drawBalls() {
  for (const ball of balls) {
    drawBall(ball);
  }
}

function render(timestamp) {
  let deltaSeconds = 0;
  if (lastFrameTime !== null) {
    deltaSeconds = Math.min((timestamp - lastFrameTime) / 1000, 0.05);
  }
  lastFrameTime = timestamp;

  if (gameState === "PLAYING") {
    updateCountdown(timestamp);
    if (gameState === "PLAYING") {
      updatePhysics(deltaSeconds);
      if (
        LEVEL_CONFIGS[currentLevel].allowedShots &&
        shotsRemaining === 0 &&
        !areBallsMoving()
      ) {
        finishGame("GAME OVER");
      }
    }
  }

  updateAimSmoothing(deltaSeconds);

  drawBackground();
  drawFrame();
  drawMovingObstacles();
  drawBalls();
  drawAimGuideline();
  if (gameState === "PLAYING" && !powerDragging) {
    if (hasShot) {
      powerHint.textContent = areBallsMoving()
        ? currentLevel === 2
          ? "Shot taken - wait for the balls and moving bumpers"
          : currentLevel === 3
            ? "Shot taken - wait for the balls and obstacles"
            : currentLevel === 4
              ? "Shot taken - wait for the balls and hazards"
              : currentLevel === 5
                ? "Shot taken - wait for the balls and championship hazards"
              : "Shot taken - wait for the balls to stop"
        : "Balls stopped - aim for your next shot";
    } else {
      powerHint.textContent = areBallsMoving()
        ? "Balls are moving - wait before shooting"
        : currentLevel === 2
          ? "Time your bank shot around the moving bumpers"
          : currentLevel === 3
            ? "Bank around the fixed bumpers to reach the targets"
            : currentLevel === 4
              ? "Bank around the moving hazards; shots are limited"
              : currentLevel === 5
                ? "Find a bank through the moving championship hazards"
              : "Aim, drag to set power, then release to shoot";
    }
  }
  animationFrameId = window.requestAnimationFrame(render);
}

function updateTimerDisplay() {
  const displayedSeconds = Math.ceil(remainingSeconds);
  timerDisplay.dataset.urgent =
    currentLevel === 2 && remainingSeconds <= 15 ? "true" : "false";
  const minutes = Math.floor(displayedSeconds / 60);
  const seconds = displayedSeconds % 60;
  const timerText =
    `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  if (timerText !== lastTimerText) {
    timerDisplay.textContent = timerText;
    lastTimerText = timerText;
  }
}

function updateShotsDisplay() {
  shotsDisplay.textContent = String(shotsRemaining);
}

function updateCountdown(timestamp) {
  if (gameState !== "PLAYING" || lastTimerTime === null) {
    return;
  }

  const elapsedSeconds = Math.max(0, (timestamp - lastTimerTime) / 1000);
  lastTimerTime = timestamp;
  remainingSeconds = Math.max(0, remainingSeconds - elapsedSeconds);
  updateTimerDisplay();

  if (remainingSeconds === 0) {
    finishGame("GAME OVER");
  }
}

function setGameState(state) {
  gameState = state;
  const levelConfig = LEVEL_CONFIGS[currentLevel];
  const canChooseLevel = state === "READY" || state === "WIN" || state === "GAME OVER";
  statusBadge.textContent = state;
  statusBadge.dataset.state = state.toLowerCase().replace(" ", "-");
  levelDisplay.textContent = String(currentLevel).padStart(2, "0");
  if (state !== "PLAYING") {
    lastTimerTime = null;
  }

  const overlayVisible = state !== "PLAYING";
  tableOverlay.classList.toggle("is-hidden", !overlayVisible);
  levelSelection.hidden = !canChooseLevel;
  updateLevelSelection();
  pauseButton.hidden = state !== "PLAYING" && state !== "PAUSED";
  pauseButton.textContent = state === "PAUSED" ? "RESUME" : "PAUSE";
  pauseButton.setAttribute("aria-pressed", String(state === "PAUSED"));
  pauseButton.setAttribute(
    "aria-label",
    state === "PAUSED" ? "Resume game" : "Pause game"
  );
  restartCurrentButton.hidden = state !== "PLAYING" && state !== "PAUSED";
  restartCurrentButton.setAttribute("aria-label", `Restart level ${currentLevel}`);
  startButton.hidden = state !== "READY";
  restartButton.hidden = state !== "WIN" && state !== "GAME OVER";
  const hasShotLimit = Boolean(levelConfig.allowedShots);
  shotsProgress.hidden = !hasShotLimit;
  scorePanel.classList.toggle("has-shot-limit", hasShotLimit);
  updateShotsDisplay();
  startButtonLabel.textContent = `START LEVEL ${currentLevel}`;
  if (state === "WIN") {
    restartButtonLabel.textContent =
      currentLevel === 5 ? "REPLAY CHAMPIONSHIP" : `REPLAY LEVEL ${currentLevel}`;
  } else if (state === "GAME OVER") {
    restartButtonLabel.textContent = `RETRY LEVEL ${currentLevel}`;
  }

  if (state !== "PLAYING") {
    if (powerDragging) {
      powerDragging = false;
      setShotPower(0);
      powerDragStartX = 0;
      powerDragStartY = 0;
    }
  }

  if (state === "READY") {
    overlayKicker.textContent = `LEVEL 0${currentLevel} BRIEFING`;
    overlayTitle.textContent = levelConfig.title;
    overlayMessage.textContent = levelConfig.instructions;
  } else if (state === "PAUSED") {
    overlayKicker.textContent = "SESSION PAUSED";
    overlayTitle.textContent = "PAUSED";
    overlayMessage.textContent = "Resume when you are ready to continue.";
    powerHint.textContent = "Game paused";
  } else if (state === "WIN") {
    if (currentLevel === 5) {
      overlayKicker.textContent = "CHAMPIONSHIP VICTORY";
      overlayTitle.textContent = "YOU ARE THE CHAMPION";
      overlayMessage.textContent =
        `All ${totalTargetCount} targets pocketed. Final score: ${score}.`;
    } else {
      overlayKicker.textContent = `LEVEL ${currentLevel} COMPLETE`;
      overlayTitle.textContent = "LEVEL COMPLETE";
      overlayMessage.textContent =
        `All ${totalTargetCount} targets pocketed. Final score: ${score}.`;
    }
  } else if (state === "GAME OVER") {
    const ranOutOfShots =
      Boolean(levelConfig.allowedShots) && shotsRemaining === 0;
    overlayKicker.textContent = ranOutOfShots ? "SHOT LIMIT REACHED" : "TIME EXPIRED";
    overlayTitle.textContent = "GAME OVER";
    overlayMessage.textContent = ranOutOfShots
      ? `No shots remain with ${totalTargetCount - targetsPocketed} targets remaining.`
      : `Time ran out with ${totalTargetCount - targetsPocketed} targets remaining.`;
  } else {
    powerHint.textContent = areBallsMoving()
      ? "Balls are moving - wait before shooting"
      : currentLevel === 2
        ? "Time your bank shot around the moving bumpers"
        : currentLevel === 3
          ? "Bank around the fixed bumpers to reach the targets"
          : currentLevel === 4
            ? "Bank around the moving hazards; shots are limited"
            : currentLevel === 5
              ? "Find a bank through the moving championship hazards"
            : "Aim, drag to set power, then release to shoot";
  }
}

function loadLevel(level) {
  currentLevel = level;
  const levelConfig = LEVEL_CONFIGS[currentLevel];
  balls.splice(
    0,
    balls.length,
    { ...cueBallTemplate },
    ...levelConfig.targetBalls.map((ball) => ({ ...ball }))
  );
  totalTargetCount = levelConfig.targetBalls.length;
  layoutBalls();
  resetMovingObstacles();
  score = 0;
  targetsPocketed = 0;
  shotsRemaining = levelConfig.allowedShots || 0;
  remainingSeconds = levelConfig.timerSeconds;
  scoreDisplay.textContent = "0000";
  targetCounter.textContent = String(totalTargetCount);
  updateShotsDisplay();
  updateTimerDisplay();
  hasShot = false;
  powerDragging = false;
  powerDragStartX = 0;
  powerDragStartY = 0;
  aimState.active = false;
  aimState.angle = 0;
  aimState.targetAngle = 0;
  aimState.pointerDistance = 0;
  setShotPower(0);
  levelDisplay.textContent = String(currentLevel).padStart(2, "0");
}

function selectLevel(level) {
  if (
    (gameState !== "READY" && gameState !== "WIN" && gameState !== "GAME OVER") ||
    (level === 2 && !level2Unlocked) ||
    (level === 3 && !level3Unlocked) ||
    (level === 4 && !level4Unlocked) ||
    (level === 5 && !level5Unlocked) ||
    !LEVEL_CONFIGS[level]
  ) {
    return;
  }

  loadLevel(level);
  updateTimerDisplay();
  setGameState("READY");
}

function beginCurrentLevel() {
  resumeGameAudio();
  loadLevel(currentLevel);
  startButton.setAttribute("aria-pressed", "true");
  updateTimerDisplay();
  lastTimerTime = performance.now();
  setGameState("PLAYING");
}

function startSelectedLevel() {
  if (gameState === "READY") {
    beginCurrentLevel();
  }
}

function restartSelectedLevel() {
  if (gameState === "WIN" || gameState === "GAME OVER") {
    beginCurrentLevel();
  }
}

function restartCurrentLevel() {
  if (gameState === "PLAYING" || gameState === "PAUSED") {
    beginCurrentLevel();
  }
}

function togglePause() {
  if (gameState === "PLAYING") {
    updateCountdown(performance.now());
    if (gameState === "PLAYING") {
      setGameState("PAUSED");
    }
  } else if (gameState === "PAUSED") {
    resumeGameAudio();
    lastTimerTime = performance.now();
    setGameState("PLAYING");
  }
}

function finishGame(state) {
  if (gameState !== "PLAYING") {
    return;
  }

  aimState.active = false;
  setShotPower(0);
  setGameState(state);
}

function initialize() {
  if (!context) {
    throw new Error("Unable to initialize the HTML5 Canvas 2D context.");
  }

  resizeCanvas();
  initializeAudioControls();
  updateTimerDisplay();
  targetCounter.textContent = String(totalTargetCount);
  setGameState("READY");
  window.addEventListener("resize", resizeCanvas);
  canvas.addEventListener("pointermove", handlePointerMove);
  canvas.addEventListener("pointerdown", handlePointerDown);
  canvas.addEventListener("pointerup", handlePointerUp);
  canvas.addEventListener("pointercancel", handlePointerCancel);
  canvas.addEventListener("pointerleave", () => {
    if (!powerDragging) {
      aimState.active = false;
    }
  });
  startButton.addEventListener("click", startSelectedLevel);
  restartButton.addEventListener("click", restartSelectedLevel);
  restartCurrentButton.addEventListener("click", restartCurrentLevel);
  musicButton.addEventListener("click", toggleMusic);
  playLevelTwoButton.addEventListener("click", () => selectLevel(2));
  playLevelOneButton.addEventListener("click", () => selectLevel(1));
  playLevelThreeButton.addEventListener("click", () => selectLevel(3));
  playLevelFourButton.addEventListener("click", () => selectLevel(4));
  playLevelFiveButton.addEventListener("click", () => selectLevel(5));
  pauseButton.addEventListener("click", togglePause);
  animationFrameId = window.requestAnimationFrame(render);
}

window.addEventListener("beforeunload", () => {
  if (musicIntervalId !== null) {
    window.clearInterval(musicIntervalId);
  }
  if (animationFrameId !== null) {
    window.cancelAnimationFrame(animationFrameId);
  }
});

initialize();
