import type { LaneView } from "../race/race-controller";
import type { SortFrame } from "../race/sort-playback";

export interface CanvasSize {
  /** CSS pixels. */
  width: number;
  height: number;
}

const COLORS = {
  lane: "#171b24",
  label: "#e8eaf0",
  bar: "#6b7389",
  finished: "#4cc38a",
  compare: "#f5c542",
  write: "#ff5d73",
};

const LANE_GAP = 8;
const LABEL_HEIGHT = 22;
const PADDING = 6;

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
    ctx.fillStyle = COLORS.lane;
    ctx.fillRect(0, snap(top), size.width, snap(laneHeight));

    ctx.font = "600 13px system-ui, sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillStyle = COLORS.label;
    ctx.textAlign = "left";
    ctx.fillText(lane.name, PADDING, top + LABEL_HEIGHT / 2);
    if (lane.finished) {
      ctx.fillStyle = COLORS.finished;
      ctx.textAlign = "right";
      ctx.fillText("finished", size.width - PADDING, top + LABEL_HEIGHT / 2);
    }

    drawBars(ctx, lane, {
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
  { left, bottom, width, height, snap }: BarArea,
): void {
  const slot = width / values.length;
  const gap = slot >= 4 ? 1 : 0;
  // A write sets one bar and a swap changes two, so both use the write color.
  const touched =
    active === undefined ? [] : active.type === "write" ? [active.index] : [active.a, active.b];
  const activeColor = active?.type === "compare" ? COLORS.compare : COLORS.write;

  values.forEach((value, i) => {
    const x = snap(left + i * slot);
    const barWidth = snap(left + (i + 1) * slot) - x - gap;
    // Bar heights run from 1 to the number of bars.
    const y = snap(bottom - (value / values.length) * height);
    ctx.fillStyle = touched.includes(i) ? activeColor : finished ? COLORS.finished : COLORS.bar;
    ctx.fillRect(x, y, barWidth, snap(bottom) - y);
  });
}
