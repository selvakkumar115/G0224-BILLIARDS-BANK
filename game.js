"use strict";

const canvas = document.getElementById("gameCanvas");
const context = canvas.getContext("2d");
const statusBadge = document.getElementById("statusBadge");
const startButton = document.getElementById("startButton");
const tableOverlay = document.getElementById("tableOverlay");
const levelDisplay = document.getElementById("levelDisplay");
const timerDisplay = document.getElementById("timerDisplay");
const scoreDisplay = document.getElementById("scoreDisplay");

let canvasWidth = 0;
let canvasHeight = 0;
let animationFrameId = null;
let gameStarted = false;
let elapsedSeconds = 0;
let lastTimerSecond = null;

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const devicePixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  canvasWidth = Math.max(1, Math.floor(rect.width));
  canvasHeight = Math.max(1, Math.floor(rect.height));

  canvas.width = Math.floor(canvasWidth * devicePixelRatio);
  canvas.height = Math.floor(canvasHeight * devicePixelRatio);
  context.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
}

function drawBackground() {
  const gradient = context.createLinearGradient(0, 0, 0, canvasHeight);
  gradient.addColorStop(0, "#116443");
  gradient.addColorStop(0.55, "#0b5638");
  gradient.addColorStop(1, "#08432f");
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvasWidth, canvasHeight);

  context.save();
  context.globalAlpha = 0.08;
  context.strokeStyle = "#d9eadf";
  context.lineWidth = 1;

  const spacing = 42;
  for (let x = -canvasHeight; x < canvasWidth + canvasHeight; x += spacing) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x + canvasHeight, canvasHeight);
    context.stroke();
  }
  context.restore();
}

function drawFrame() {
  const inset = 18;
  const railWidth = Math.min(34, canvasWidth * 0.045);
  context.save();
  context.fillStyle = "#4a2d1e";
  context.fillRect(inset - railWidth, inset - railWidth, canvasWidth - (inset - railWidth) * 2, canvasHeight - (inset - railWidth) * 2);
  context.fillStyle = "#17392b";
  context.fillRect(inset - railWidth + 5, inset - railWidth + 5, canvasWidth - (inset - railWidth + 5) * 2, canvasHeight - (inset - railWidth + 5) * 2);
  context.strokeStyle = "rgba(215, 189, 114, 0.52)";
  context.lineWidth = 2;
  context.strokeRect(inset - 2, inset - 2, canvasWidth - (inset - 2) * 2, canvasHeight - (inset - 2) * 2);

  const pocketRadius = Math.max(10, Math.min(18, canvasWidth * 0.018));
  const pocketPositions = [
    [inset, inset],
    [canvasWidth / 2, inset],
    [canvasWidth - inset, inset],
    [inset, canvasHeight - inset],
    [canvasWidth / 2, canvasHeight - inset],
    [canvasWidth - inset, canvasHeight - inset]
  ];

  for (const [x, y] of pocketPositions) {
    const pocketGradient = context.createRadialGradient(x, y, 2, x, y, pocketRadius);
    pocketGradient.addColorStop(0, "#020503");
    pocketGradient.addColorStop(0.72, "#06130d");
    pocketGradient.addColorStop(1, "#2d2418");
    context.beginPath();
    context.arc(x, y, pocketRadius, 0, Math.PI * 2);
    context.fillStyle = pocketGradient;
    context.fill();
  }
  context.restore();
}

function render(timestamp) {
  drawBackground();
  drawFrame();
  if (gameStarted) {
    const elapsedWholeSeconds = Math.floor((timestamp - lastTimerSecond) / 1000);
    if (elapsedWholeSeconds >= 1) {
      elapsedSeconds += elapsedWholeSeconds;
      lastTimerSecond += elapsedWholeSeconds * 1000;
      updateTimer();
    }
  }
  animationFrameId = window.requestAnimationFrame(render);
}

function updateTimer() {
  const minutes = Math.floor(elapsedSeconds / 60);
  const seconds = elapsedSeconds % 60;
  timerDisplay.textContent =
    `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function startGame() {
  if (gameStarted) {
    return;
  }

  gameStarted = true;
  elapsedSeconds = 0;
  lastTimerSecond = performance.now();
  levelDisplay.textContent = "01";
  scoreDisplay.textContent = "0000";
  statusBadge.textContent = "STARTED";
  startButton.setAttribute("aria-pressed", "true");
  tableOverlay.classList.add("is-hidden");
  updateTimer();
}

function initialize() {
  if (!context) {
    throw new Error("Unable to initialize the HTML5 Canvas 2D context.");
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  startButton.addEventListener("click", startGame);
  animationFrameId = window.requestAnimationFrame(render);
}

window.addEventListener("beforeunload", () => {
  if (animationFrameId !== null) {
    window.cancelAnimationFrame(animationFrameId);
  }
});

initialize();
