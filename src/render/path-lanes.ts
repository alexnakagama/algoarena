import type { PathFrame } from "../race/path-playback";
import type { LaneView } from "../race/race-controller";
import { drawLaneFrame } from "./lane-frame";
import type { CanvasSize } from "./sort-lanes";
import { LABEL_HEIGHT, LANE_GAP, laneColor, PADDING, THEME } from "./theme";

const TWO_COLUMN_WIDTH = 480;
const MIN_ALPHA = 0.25;
const MAX_ALPHA = 0.8;
const MUD_COVER = 0.75;
const GLOW = 8;

/** Lanes go two to a row, or one below a phone-sized width. */
export function pathColumns(width: number): 1 | 2 {
  return width < TWO_COLUMN_WIDTH ? 1 : 2;
}

/**
 * Draws the lanes in `pathColumns` columns. `size` is in CSS pixels, and the context's transform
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
  const columns = pathColumns(size.width);
  const rows = Math.ceil(lanes.length / columns);
  const laneWidth = (size.width - LANE_GAP * (columns - 1)) / columns;
  const laneHeight = (size.height - LANE_GAP * (rows - 1)) / rows;

  lanes.forEach((lane, index) => {
    const left = (index % columns) * (laneWidth + LANE_GAP);
    const top = Math.floor(index / columns) * (laneHeight + LANE_GAP);
    const color = laneColor(index);
    const box = {
      left: snap(left),
      top: snap(top),
      width: snap(laneWidth),
      height: snap(laneHeight),
    };
    drawLaneFrame(ctx, box, lane, color);

    drawGrid(ctx, lane, color, {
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
  { grid, visitOrder, path, active }: LaneView<PathFrame>,
  color: string,
  { left, top, width, height, snap }: GridArea,
): void {
  const side = Math.min(width / grid.width, height / grid.height);
  const originX = left + (width - side * grid.width) / 2;
  const originY = top + (height - side * grid.height) / 2;
  const gap = side >= 4 ? 1 : 0;
  const route = new Set(path);

  // Fixed for the whole race, so a cell keeps its shade as the search goes on.
  const openCells = grid.walls.filter((wall) => !wall).length;

  const isMud = (cell: number) => (grid.costs[cell] as number) > 1;

  const styleOf = (cell: number): { fill: string; alpha?: number; glow?: boolean } => {
    if (cell === grid.start) return { fill: THEME.start };
    if (cell === grid.goal) return { fill: THEME.goal };
    if (grid.walls[cell]) return { fill: THEME.wall };
    if (cell === active) return { fill: color, glow: true };
    // The route and the visited tint let more of the mud underneath show.
    const cover = isMud(cell) ? MUD_COVER : 1;
    if (route.has(cell)) return { fill: THEME.route, alpha: cover };
    const order = visitOrder[cell];
    if (!order) return { fill: isMud(cell) ? THEME.mud : THEME.open };
    const tint = MIN_ALPHA + (MAX_ALPHA - MIN_ALPHA) * (order / openCells);
    return { fill: color, alpha: tint * cover };
  };

  grid.walls.forEach((_, cell) => {
    const column = cell % grid.width;
    const row = Math.floor(cell / grid.width);
    const x = snap(originX + column * side);
    const y = snap(originY + row * side);
    const cellWidth = snap(originX + (column + 1) * side) - x - gap;
    const cellHeight = snap(originY + (row + 1) * side) - y - gap;
    const { fill, alpha = 1, glow = false } = styleOf(cell);
    // Opaque mud goes under anything translucent, so it still reads through.
    if (alpha < 1 && isMud(cell)) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = THEME.mud;
      ctx.shadowBlur = 0;
      ctx.fillRect(x, y, cellWidth, cellHeight);
    }
    ctx.globalAlpha = alpha;
    ctx.fillStyle = fill;
    ctx.shadowColor = fill;
    ctx.shadowBlur = glow ? GLOW : 0;
    ctx.fillRect(x, y, cellWidth, cellHeight);
  });
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}
