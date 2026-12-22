import type { Algorithm, SortEvent } from "../../core/events";

export type SortId = "quick" | "merge" | "heap" | "bubble";

type Sort = Algorithm<number[], SortEvent>;

// Every index passed in here is in range, so the fallback never applies.
const at = (values: number[], index: number): number => values[index] ?? 0;

/** Swaps two elements and reports it. */
function* swap(values: number[], a: number, b: number): Generator<SortEvent, void> {
  const held = at(values, a);
  values[a] = at(values, b);
  values[b] = held;
  yield { type: "swap", a, b };
}

/** Hoare partition around the middle element, which keeps sorted input fast. */
const quickSort: Sort = function* (values) {
  function* sort(low: number, high: number): Generator<SortEvent, void> {
    if (low >= high) return;
    // `pivotAt` follows the pivot as swaps move it, so compares point at it.
    let pivotAt = (low + high) >>> 1;
    const pivot = at(values, pivotAt);
    let i = low;
    let j = high;
    while (i <= j) {
      for (;;) {
        yield { type: "compare", a: i, b: pivotAt };
        if (at(values, i) >= pivot) break;
        i++;
      }
      for (;;) {
        yield { type: "compare", a: j, b: pivotAt };
        if (at(values, j) <= pivot) break;
        j--;
      }
      if (i > j) break;
      if (i !== j) {
        yield* swap(values, i, j);
        if (pivotAt === i) pivotAt = j;
        else if (pivotAt === j) pivotAt = i;
      }
      i++;
      j--;
    }
    yield* sort(low, j);
    yield* sort(i, high);
  }
  yield* sort(0, values.length - 1);
};

/** Top-down merge sort. Only the left run is buffered, and only writes to the array cost. */
const mergeSort: Sort = function* (values) {
  function* sort(low: number, high: number): Generator<SortEvent, void> {
    if (low >= high) return;
    const mid = (low + high) >>> 1;
    yield* sort(low, mid);
    yield* sort(mid + 1, high);

    const left = values.slice(low, mid + 1);
    let i = 0;
    let j = mid + 1;
    let k = low;
    while (i < left.length && j <= high) {
      // `low + i` is where the buffered element started, for highlighting.
      yield { type: "compare", a: low + i, b: j };
      const takeLeft = at(left, i) <= at(values, j);
      const value = takeLeft ? at(left, i++) : at(values, j++);
      values[k] = value;
      yield { type: "write", index: k++, value };
    }
    // What remains of the right run is already in place.
    while (i < left.length) {
      const value = at(left, i++);
      values[k] = value;
      yield { type: "write", index: k++, value };
    }
  }
  yield* sort(0, values.length - 1);
};

const heapSort: Sort = function* (values) {
  function* siftDown(start: number, end: number): Generator<SortEvent, void> {
    let root = start;
    while (2 * root + 1 < end) {
      let child = 2 * root + 1;
      if (child + 1 < end) {
        yield { type: "compare", a: child, b: child + 1 };
        if (at(values, child) < at(values, child + 1)) child++;
      }
      yield { type: "compare", a: root, b: child };
      if (at(values, root) >= at(values, child)) return;
      yield* swap(values, root, child);
      root = child;
    }
  }

  for (let start = (values.length >>> 1) - 1; start >= 0; start--) {
    yield* siftDown(start, values.length);
  }
  for (let end = values.length - 1; end > 0; end--) {
    yield* swap(values, 0, end);
    yield* siftDown(0, end);
  }
};

/** Stops at the last swap of the previous pass, so sorted input takes one pass. */
const bubbleSort: Sort = function* (values) {
  let end = values.length - 1;
  while (end > 0) {
    let lastSwap = 0;
    for (let i = 0; i < end; i++) {
      yield { type: "compare", a: i, b: i + 1 };
      if (at(values, i) > at(values, i + 1)) {
        yield* swap(values, i, i + 1);
        lastSwap = i;
      }
    }
    end = lastSwap;
  }
};

export const SORTS: readonly { id: SortId; name: string; run: Sort }[] = [
  { id: "quick", name: "Quicksort", run: quickSort },
  { id: "merge", name: "Merge sort", run: mergeSort },
  { id: "heap", name: "Heapsort", run: heapSort },
  { id: "bubble", name: "Bubble sort", run: bubbleSort },
];
