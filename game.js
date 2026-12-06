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

  const pocketRadius = Math.max(10, Math.min(21, table.width * 0.019));
  const pocketPositions = [
    [innerX, innerY],
    [innerX + innerWidth / 2, innerY],
    [innerX + innerWidth, innerY],
    [innerX, innerY + innerHeight],
    [innerX + innerWidth / 2, innerY + innerHeight],
    [innerX + innerWidth, innerY + innerHeight]
  ];

  for (const [x, y] of pocketPositions) {
    context.save();
    context.shadowColor = "rgba(0, 0, 0, 0.9)";
    context.shadowBlur = pocketRadius * 0.7;
    const pocketGradient = context.createRadialGradient(x - pocketRadius * 0.25, y - pocketRadius * 0.25, 1, x, y, pocketRadius);
    pocketGradient.addColorStop(0, "#000");
    pocketGradient.addColorStop(0.72, "#020806");
    pocketGradient.addColorStop(1, "#1d1710");
    context.beginPath();
    context.arc(x, y, pocketRadius, 0, Math.PI * 2);
    context.fillStyle = pocketGradient;
    context.fill();
    context.lineWidth = Math.max(2, pocketRadius * 0.12);
    context.strokeStyle = "#8f7951";
    context.stroke();
    context.restore();
  }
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
