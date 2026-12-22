import type { LaneView } from "../race/race-controller";
import type { SortFrame } from "../race/sort-playback";
import { drawLaneFrame } from "./lane-frame";
import { LABEL_HEIGHT, LANE_GAP, laneColor, PADDING, THEME } from "./theme";

export interface CanvasSize {
  /** CSS pixels. */
  width: number;
  height: number;
}

const MIN_ALPHA = 0.35;
const GLOW = 8;

/**
 * Draws one row per lane. `size` is in CSS pixels, and the context's transform should
 * scale by the device pixel ratio, so bar edges can be snapped to device pixels.
 */
export function drawSortLanes(
  ctx: CanvasRenderingContext2D,
  size: CanvasSize,
  lanes: readonly LaneView<SortFrame>[],
): void {
  ctx.clearRect(0, 0, size.width, size.height);
  const ratio = ctx.getTransform().a || 1;
  const snap = (value: number) => Math.round(value * ratio) / ratio;
  const laneHeight = (size.height - LANE_GAP * (lanes.length - 1)) / lanes.length;

  lanes.forEach((lane, index) => {
    const top = index * (laneHeight + LANE_GAP);
    const color = laneColor(index);
    const box = { left: 0, top: snap(top), width: size.width, height: snap(laneHeight) };
    drawLaneFrame(ctx, box, lane, color);

    drawBars(ctx, lane, color, {
      left: PADDING,
      bottom: top + laneHeight - PADDING,
      width: size.width - PADDING * 2,
      height: Math.max(laneHeight - LABEL_HEIGHT - PADDING, 0),
      snap,
    });
  });
}

interface BarArea {
  left: number;
  bottom: number;
  width: number;
  height: number;
  snap: (value: number) => number;
}

function drawBars(
  ctx: CanvasRenderingContext2D,
  { values, active, finished }: LaneView<SortFrame>,
  color: string,
  { left, bottom, width, height, snap }: BarArea,
): void {
  const slot = width / values.length;
  const gap = slot >= 4 ? 1 : 0;
  // A write sets one bar and a swap changes two, so both use the write color.
  const touched =
    active === undefined ? [] : active.type === "write" ? [active.index] : [active.a, active.b];
  const activeColor = active?.type === "compare" ? THEME.compare : THEME.write;

  values.forEach((value, i) => {
    const x = snap(left + i * slot);
    const barWidth = snap(left + (i + 1) * slot) - x - gap;
    // Bar heights run from 1 to the number of bars.
    const y = snap(bottom - (value / values.length) * height);
    const isActive = touched.includes(i);
    const shade = MIN_ALPHA + (1 - MIN_ALPHA) * (value / values.length);
    ctx.globalAlpha = isActive || finished ? 1 : shade;
    ctx.fillStyle = isActive ? activeColor : color;
    ctx.shadowColor = activeColor;
    ctx.shadowBlur = isActive ? GLOW : 0;
    ctx.fillRect(x, y, barWidth, snap(bottom) - y);
  });
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}
