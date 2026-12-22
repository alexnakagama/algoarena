import { createRng, type Rng } from "../core/rng";

export type InputShape = "random" | "nearly-sorted" | "reversed" | "few-unique";

export const MIN_SIZE = 16;
export const MAX_SIZE = 128;

export interface SortInputOptions {
  seed: number;
  size: number;
  shape: InputShape;
}

function shuffle(values: number[], rng: Rng): number[] {
  for (let i = values.length - 1; i > 0; i--) {
    swapAt(values, i, Math.floor(rng() * (i + 1)));
  }
  return values;
}

function swapAt(values: number[], a: number, b: number): void {
  const held = values[a] as number;
  values[a] = values[b] as number;
  values[b] = held;
}

/** Bar heights from 1 to `size`. The same options always give the same array. */
export function createSortInput({ seed, size, shape }: SortInputOptions): number[] {
  if (!Number.isInteger(size) || size < MIN_SIZE || size > MAX_SIZE) {
    throw new RangeError(`size must be an integer from ${MIN_SIZE} to ${MAX_SIZE}, got ${size}`);
  }
  const rng = createRng(seed);
  const ascending = Array.from({ length: size }, (_, i) => i + 1);

  switch (shape) {
    case "random":
      return shuffle(ascending, rng);
    case "nearly-sorted":
      // A few neighbouring pairs out of place.
      for (let n = 0; n < size / 16; n++) {
        const i = Math.floor(rng() * (size - 1));
        swapAt(ascending, i, i + 1);
      }
      return ascending;
    case "reversed":
      return ascending.reverse();
    case "few-unique":
      // Four heights, a quarter of the way apart.
      return ascending.map(() => Math.ceil(((1 + Math.floor(rng() * 4)) * size) / 4));
  }
}
