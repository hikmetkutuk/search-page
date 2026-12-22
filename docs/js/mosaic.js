const HEX_CORNERS = 6;
const HEX_RADIUS = 9;
const HEX_WIDTH = HEX_RADIUS * Math.sqrt(3);
const ROW_HEIGHT = HEX_RADIUS * 1.5;
const AREA = { left: -6, top: 40, width: 390, height: 230 };

// Each color wave starts at these points and spreads outwards.
const SEEDS = [
  { x: 340, y: 120, start: 0 },
  { x: 200, y: 110, start: 300 },
  { x: 20, y: 200, start: 600 },
  { x: 130, y: 220, start: 900 },
];
const FILL_MS_PER_UNIT = 26;

// Scatter keeps wave fronts and color borders from looking like straight lines.
const SCATTER_STEPS = 11;
const SCATTER_MS = 90;
const SCATTER_POSITION = 1 / 40;

const LOOK_RANGE = 8;
const FULL_LOOK_CHARS = 30;

function hexPoints(x, y) {
  return Array.from({ length: HEX_CORNERS }, (_, corner) => {
    const angle = (Math.PI / 3) * corner + Math.PI / 6;
    const cornerX = x + HEX_RADIUS * Math.cos(angle);
    const cornerY = y + HEX_RADIUS * Math.sin(angle);
    return `${cornerX.toFixed(1)},${cornerY.toFixed(1)}`;
  }).join(" ");
}

function createCell(row, column) {
  const x = AREA.left + (column + (row % 2) / 2) * HEX_WIDTH;
  const y = AREA.top + row * ROW_HEIGHT;
  const scatter = (row * 7 + column * 5 + row * column * 3) % SCATTER_STEPS;
  const arrivals = SEEDS.map(
    (seed) => seed.start + Math.hypot(x - seed.x, y - seed.y) * FILL_MS_PER_UNIT,
  );
  return {
    points: hexPoints(x, y),
    delay: Math.round(Math.min(...arrivals) + scatter * SCATTER_MS),
    position: (x - AREA.left) / AREA.width + (scatter - (SCATTER_STEPS - 1) / 2) * SCATTER_POSITION,
  };
}

/** Honeycomb cells covering the drawing; `position` goes from about 0 (tail) to 1 (head). */
export function createCells() {
  const cells = [];
  for (let row = 0; row * ROW_HEIGHT <= AREA.height; row += 1) {
    for (let column = 0; column * HEX_WIDTH <= AREA.width; column += 1) {
      cells.push(createCell(row, column));
    }
  }
  return cells;
}

/** Color at a position; positions outside 0..1 use the nearest end. */
export function colorAt(position, colors) {
  const index = Math.floor(position * colors.length);
  return colors[Math.min(colors.length - 1, Math.max(0, index))];
}

/** Horizontal pupil shift that follows the typed text from left to right. */
export function lookOffset(textLength) {
  if (textLength === 0) {
    return 0;
  }
  const progress = Math.min(1, textLength / FULL_LOOK_CHARS);
  return (progress * 2 - 1) * LOOK_RANGE;
}
