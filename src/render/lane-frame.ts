import { LABEL_HEIGHT, PADDING, THEME } from "./theme";

export interface LaneBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface LaneHeader {
  name: string;
  ticks: number;
  place: number | undefined;
}

const PLACES = ["1st", "2nd", "3rd", "4th"];
const RADIUS = 8;
const BADGE_HEIGHT = 16;

/** Draws a lane's panel and header: name, place badge once placed, and ticks. */
export function drawLaneFrame(
  ctx: CanvasRenderingContext2D,
  { left, top, width, height }: LaneBox,
  { name, ticks, place }: LaneHeader,
  color: string,
): void {
  ctx.fillStyle = THEME.panel;
  ctx.beginPath();
  ctx.roundRect(left, top, width, height, RADIUS);
  ctx.fill();

  const middle = top + LABEL_HEIGHT / 2;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.font = "600 13px system-ui, sans-serif";
  ctx.fillStyle = color;
  ctx.fillText(name, left + PADDING, middle);

  if (place !== undefined) {
    const badgeLeft = left + PADDING * 2 + ctx.measureText(name).width;
    const text = PLACES[place - 1] ?? `${place}th`;
    ctx.font = "700 11px system-ui, sans-serif";
    const badgeWidth = ctx.measureText(text).width + PADDING * 2;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(badgeLeft, middle - BADGE_HEIGHT / 2, badgeWidth, BADGE_HEIGHT, BADGE_HEIGHT / 2);
    ctx.fill();
    ctx.fillStyle = THEME.panel;
    ctx.fillText(text, badgeLeft + PADDING, middle);
  }

  ctx.font = "13px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.fillStyle = THEME.muted;
  ctx.fillText(`${ticks} ticks`, left + width - PADDING, middle);
}
