import { seededRandom } from "./random.ts";

const WIDTH = 1200;
const HEIGHT = 750;
// grain, from broad stains to single specks: columns, rows, strength
const GRAIN = [
  [7, 5, 0.2],
  [24, 15, 0.13],
  [90, 56, 0.1],
  [WIDTH, HEIGHT, 0.09],
] as const;

const makeCanvas = (width: number, height: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
};

const drawGrain = (page: CanvasRenderingContext2D, random: () => number) => {
  for (const [columns, rows, strength] of GRAIN) {
    const canvas = makeCanvas(columns, rows);
    const tile = canvas.getContext("2d");
    if (!tile) continue;
    const pixels = tile.createImageData(columns, rows);
    const { data } = pixels;
    for (let i = 0; i < data.length; i += 4) {
      const light = random() > 0.5;
      data[i] = light ? 255 : 150;
      data[i + 1] = light ? 246 : 108;
      data[i + 2] = light ? 214 : 46;
      data[i + 3] = random() * 255;
    }
    tile.putImageData(pixels, 0, 0);
    page.globalAlpha = strength;
    page.imageSmoothingQuality = "high";
    page.drawImage(canvas, 0, 0, WIDTH, HEIGHT);
  }
};

const drawFibres = (page: CanvasRenderingContext2D, random: () => number) => {
  for (let i = 0; i < 900; i++) {
    page.globalAlpha = 0.05 + random() * 0.13;
    page.strokeStyle = random() > 0.45 ? "#7d5a22" : "#fff8df";
    page.lineWidth = 0.5 + random() * 0.6;
    const x = random() * WIDTH;
    const y = random() * HEIGHT;
    const angle = random() * 6.3;
    const length = 6 + random() * 24;
    const dx = Math.cos(angle) * length;
    const dy = Math.sin(angle) * length;
    page.beginPath();
    page.moveTo(x, y);
    page.quadraticCurveTo(x + dx * 0.5 + random() * 8 - 4, y + dy * 0.5 + random() * 8 - 4, x + dx, y + dy);
    page.stroke();
  }
};

const drawAgeSpots = (page: CanvasRenderingContext2D, random: () => number) => {
  for (let i = 0; i < 34; i++) {
    const x = random() * WIDTH;
    const y = random() * HEIGHT;
    const radius = 3 + random() * 15;
    const spot = page.createRadialGradient(x, y, 0, x, y, radius);
    spot.addColorStop(0, "#9a6a2a");
    spot.addColorStop(1, "#9a6a2a00");
    page.globalAlpha = 0.1 + random() * 0.17;
    page.fillStyle = spot;
    page.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
};

const drawDarkEdges = (page: CanvasRenderingContext2D) => {
  const edge = page.createRadialGradient(WIDTH / 2, HEIGHT / 2, 330, WIDTH / 2, HEIGHT / 2, 770);
  edge.addColorStop(0, "#9c6c2500");
  edge.addColorStop(1, "#9c6c25");
  page.globalAlpha = 0.62;
  page.fillStyle = edge;
  page.fillRect(0, 0, WIDTH, HEIGHT);
};

// Old book paper: soft blotches, loose fibres and age spots. Drawn once, then shared by every
// section through the bg-paper-sheet utility.
export const layPaper = () => {
  const canvas = makeCanvas(WIDTH, HEIGHT);
  const page = canvas.getContext("2d");
  if (!page) return;
  const random = seededRandom(23);
  page.fillStyle = "#f0ddab";
  page.fillRect(0, 0, WIDTH, HEIGHT);
  drawGrain(page, random);
  drawFibres(page, random);
  drawAgeSpots(page, random);
  drawDarkEdges(page);
  canvas.toBlob(
    (blob) => {
      if (blob) document.documentElement.style.setProperty("--paper-sheet", `url(${URL.createObjectURL(blob)})`);
    },
    "image/jpeg",
    0.86,
  );
};
