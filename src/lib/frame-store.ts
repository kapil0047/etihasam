/**
 * Image-sequence playback helpers shared by the hero's scroll film and the
 * 360° Maharana Pratap viewer.
 *
 * Frames are fetched compressed (WebP), coarse-to-fine and nearest-first, and
 * kept as Blobs; only a handful are decoded into ImageBitmaps at once (an LRU
 * cache keyed by distance from the frame on screen), so memory stays bounded
 * however long the sequence is.
 */

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

type Options = {
  /** URL of frame i. */
  url: (i: number) => string;
  count: number;
  /** How many decoded frames to keep. */
  cap: number;
  onReady: () => void;
  /** Wrap around when looking for neighbours (a turntable). */
  loop?: boolean;
  /** Fetch everything up front in coarse-to-fine order (default true). */
  prefetchAll?: boolean;
};

export class FrameStore {
  readonly count: number;
  readonly blobs: (Blob | undefined)[];
  private bitmaps = new Map<number, ImageBitmap>();
  private decoding = new Set<number>();
  private inflight = new Set<number>();
  private order: number[] = [];
  private cursor = 0;
  private alive = true;
  focus = 0;
  direction = 1;

  constructor(private o: Options) {
    this.count = o.count;
    this.blobs = new Array(o.count);
    const seen = new Set<number>();
    for (const div of [15, 30, 60, 120, o.count]) {
      const step = Math.max(1, Math.round(o.count / div));
      for (let i = 0; i < o.count; i += step) {
        if (seen.has(i)) continue;
        seen.add(i);
        this.order.push(i);
      }
    }
    if (o.prefetchAll === false) this.order.length = 1;
    for (let k = 0; k < 6; k++) this.pump();
  }

  private wrap(i: number) {
    return this.o.loop ? ((i % this.count) + this.count) % this.count : i;
  }

  private next(): number | undefined {
    for (let d = 0; d < 18; d++) {
      const i = this.wrap(Math.round(this.focus) + d * this.direction);
      if (i >= 0 && i < this.count && !this.blobs[i] && !this.inflight.has(i)) return i;
    }
    while (this.cursor < this.order.length) {
      const i = this.order[this.cursor++];
      if (!this.blobs[i] && !this.inflight.has(i)) return i;
    }
    return undefined;
  }

  /** Start fetching again after the focus moved (when prefetchAll is off). */
  wake() {
    for (let k = this.inflight.size; k < 6; k++) this.pump();
  }

  private pump() {
    if (!this.alive) return;
    const i = this.next();
    if (i === undefined) return;
    this.inflight.add(i);
    fetch(this.o.url(i))
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
      .then((b) => {
        this.blobs[i] = b;
        if (Math.abs(i - this.focus) < 3) this.o.onReady();
      })
      .catch(() => {})
      .finally(() => {
        this.inflight.delete(i);
        this.pump();
      });
  }

  private dist(a: number, b: number) {
    const d = Math.abs(a - b);
    return this.o.loop ? Math.min(d, this.count - d) : d;
  }

  private decode(i: number) {
    i = this.wrap(i);
    const b = this.blobs[i];
    if (!b || this.decoding.has(i) || this.bitmaps.has(i)) return;
    this.decoding.add(i);
    createImageBitmap(b)
      .then((bmp) => {
        if (!this.alive) return bmp.close();
        this.bitmaps.set(i, bmp);
        while (this.bitmaps.size > this.o.cap) {
          let far = -1;
          let dist = -1;
          for (const k of this.bitmaps.keys()) {
            const d = this.dist(k, this.focus);
            if (d > dist) {
              dist = d;
              far = k;
            }
          }
          this.bitmaps.get(far)?.close();
          this.bitmaps.delete(far);
        }
        this.o.onReady();
      })
      .catch(() => {})
      .finally(() => this.decoding.delete(i));
  }

  /** The exact frame if decoded, otherwise the nearest decoded one (and ask for the exact one). */
  get(i: number): { bmp: ImageBitmap; exact: boolean } | undefined {
    i = this.wrap(i);
    this.decode(i);
    this.decode(i + this.direction);
    this.decode(i + 2 * this.direction);
    const exact = this.bitmaps.get(i);
    if (exact) return { bmp: exact, exact: true };
    for (let d = 1; d <= 60; d++) {
      const a = this.bitmaps.get(this.wrap(i - d)) ?? this.bitmaps.get(this.wrap(i + d));
      if (a) return { bmp: a, exact: false };
    }
    for (let d = 1; d < this.count; d++) {
      const lo = this.wrap(i - d);
      const hi = this.wrap(i + d);
      if (this.blobs[lo]) return void this.decode(lo);
      if (this.blobs[hi]) return void this.decode(hi);
    }
    return undefined;
  }

  dispose() {
    this.alive = false;
    for (const b of this.bitmaps.values()) b.close();
    this.bitmaps.clear();
  }
}

/** Draw a bitmap to fill a canvas (object-fit: cover), with an optional focal point. */
export function drawCover(ctx: CanvasRenderingContext2D, bmp: ImageBitmap, fx = 0.5, fy = 0.5) {
  const cw = ctx.canvas.width;
  const ch = ctx.canvas.height;
  const s = Math.max(cw / bmp.width, ch / bmp.height);
  const w = bmp.width * s;
  const h = bmp.height * s;
  ctx.drawImage(bmp, (cw - w) * fx, (ch - h) * fy, w, h);
}
