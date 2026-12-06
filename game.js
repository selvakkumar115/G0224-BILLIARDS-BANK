"use strict";

const canvas = document.getElementById("gameCanvas");
const context = canvas.getContext("2d");
const statusBadge = document.getElementById("statusBadge");

let canvasWidth = 0;
let canvasHeight = 0;
let animationFrameId = null;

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
  context.save();
  context.strokeStyle = "rgba(215, 189, 114, 0.46)";
  context.lineWidth = 2;
  context.setLineDash([8, 10]);
  context.strokeRect(
    inset,
    inset,
    Math.max(0, canvasWidth - inset * 2),
    Math.max(0, canvasHeight - inset * 2)
  );
  context.restore();
}

function render(timestamp) {
  drawBackground();
  drawFrame();
  statusBadge.textContent = "READY";
  animationFrameId = window.requestAnimationFrame(render);
}

function initialize() {
  if (!context) {
    throw new Error("Unable to initialize the HTML5 Canvas 2D context.");
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  animationFrameId = window.requestAnimationFrame(render);
}

window.addEventListener("beforeunload", () => {
  if (animationFrameId !== null) {
    window.cancelAnimationFrame(animationFrameId);
  }
});

initialize();
