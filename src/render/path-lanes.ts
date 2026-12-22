import type { PathFrame } from "../race/path-playback";
import type { LaneView } from "../race/race-controller";
import type { CanvasSize } from "./sort-lanes";

const COLORS = {
  lane: "#171b24",
  label: "#e8eaf0",
  open: "#232836",
  wall: "#6b7389",
  visited: "#2f5d8a",
  finished: "#4cc38a",
  active: "#c792ea",
  route: "#f5c542",
  start: "#e8eaf0",
  goal: "#ff5d73",
};

const COLUMNS = 2;
const LANE_GAP = 8;
const LABEL_HEIGHT = 22;
const PADDING = 6;

/**
 * Draws the lanes two to a row. `size` is in CSS pixels, and the context's transform
 * should scale by the device pixel ratio, so cell edges can be snapped to device pixels.
 */
export function drawPathLanes(
  ctx: CanvasRenderingContext2D,
  size: CanvasSize,
  lanes: readonly LaneView<PathFrame>[],
): void {
  ctx.clearRect(0, 0, size.width, size.height);
  const ratio = ctx.getTransform().a || 1;
  const snap = (value: number) => Math.round(value * ratio) / ratio;
  const rows = Math.ceil(lanes.length / COLUMNS);
  const laneWidth = (size.width - LANE_GAP * (COLUMNS - 1)) / COLUMNS;
  const laneHeight = (size.height - LANE_GAP * (rows - 1)) / rows;

  lanes.forEach((lane, index) => {
    const left = (index % COLUMNS) * (laneWidth + LANE_GAP);
    const top = Math.floor(index / COLUMNS) * (laneHeight + LANE_GAP);
    ctx.fillStyle = COLORS.lane;
    ctx.fillRect(snap(left), snap(top), snap(laneWidth), snap(laneHeight));

    ctx.font = "600 13px system-ui, sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillStyle = COLORS.label;
    ctx.textAlign = "left";
    ctx.fillText(lane.name, left + PADDING, top + LABEL_HEIGHT / 2);
    if (lane.finished) {
      ctx.fillStyle = COLORS.finished;
      ctx.textAlign = "right";
      ctx.fillText("finished", left + laneWidth - PADDING, top + LABEL_HEIGHT / 2);
    }

    drawGrid(ctx, lane, {
      left: left + PADDING,
      top: top + LABEL_HEIGHT,
      width: Math.max(laneWidth - PADDING * 2, 0),
      height: Math.max(laneHeight - LABEL_HEIGHT - PADDING, 0),
      snap,
    });
  });
}

interface GridArea {
  left: number;
  top: number;
  width: number;
  height: number;
  snap: (value: number) => number;
}

/** Draws square cells, as large as fit, centered in the area. */
function drawGrid(
  ctx: CanvasRenderingContext2D,
  { grid, visited, path, active }: LaneView<PathFrame>,
  { left, top, width, height, snap }: GridArea,
): void {
  const side = Math.min(width / grid.width, height / grid.height);
  const originX = left + (width - side * grid.width) / 2;
  const originY = top + (height - side * grid.height) / 2;
  const gap = side >= 4 ? 1 : 0;
  const route = new Set(path);

  const colorOf = (cell: number): string => {
    if (cell === grid.start) return COLORS.start;
    if (cell === grid.goal) return COLORS.goal;
    if (grid.walls[cell]) return COLORS.wall;
    if (cell === active) return COLORS.active;
    if (route.has(cell)) return COLORS.route;
    return visited[cell] ? COLORS.visited : COLORS.open;
  };

  grid.walls.forEach((_, cell) => {
    const column = cell % grid.width;
    const row = Math.floor(cell / grid.width);
    const x = snap(originX + column * side);
    const y = snap(originY + row * side);
    const cellWidth = snap(originX + (column + 1) * side) - x - gap;
    const cellHeight = snap(originY + (row + 1) * side) - y - gap;
    ctx.fillStyle = colorOf(cell);
    ctx.fillRect(x, y, cellWidth, cellHeight);
  });
}
