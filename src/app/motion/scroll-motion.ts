/**
 * One scroll listener for every scroll-linked effect on a page.
 *
 * Public pages scroll inside `#main`, not the window, so each effect registers here
 * and gets called at most once per frame while its element is near the viewport.
 */
export interface ScrollFrame {
  /** Element top relative to the viewport, in px. */
  top: number;
  height: number;
  viewport: number;
  /** 0 when the element's top reaches the viewport top, 1 when its bottom reaches the viewport bottom. */
  pinned: number;
  /** 0 when the element enters from below, 1 when it has fully left above. */
  through: number;
}

type FrameHandler = (frame: ScrollFrame) => void;

export const clamp01 = (n: number): number => Math.max(0, Math.min(1, n));

/** Re-maps `n` from the range [from, to] to [0, 1]. */
export const between = (n: number, from: number, to: number): number =>
  clamp01((n - from) / (to - from));

export class ScrollMotion {
  private readonly tracked: Array<{ el: HTMLElement; handler: FrameHandler; wasNear: boolean }> = [];
  private readonly cleanups: Array<() => void> = [];
  private pending = 0;

  constructor(private readonly scroller: HTMLElement) {
    const schedule = () => this.schedule();
    scroller.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    this.cleanups.push(() => {
      scroller.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    });
  }

  track(el: HTMLElement | null, handler: FrameHandler): void {
    if (!el) return;
    this.tracked.push({ el, handler, wasNear: true });
    this.schedule();
  }

  /** Adds `is-in` once, the first time each element enters the viewport. */
  reveal(elements: Iterable<Element>): void {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      },
      { root: this.scroller, rootMargin: '0px 0px -12% 0px' }
    );
    for (const el of elements) observer.observe(el);
    this.cleanups.push(() => observer.disconnect());
  }

  schedule(): void {
    if (this.pending) return;
    this.pending = requestAnimationFrame(() => {
      this.pending = 0;
      this.run();
    });
  }

  destroy(): void {
    cancelAnimationFrame(this.pending);
    this.cleanups.forEach((fn) => fn());
    this.tracked.length = 0;
  }

  private run(): void {
    const viewport = this.scroller.clientHeight || window.innerHeight;
    // Measure everything first, then write, so effects never force a second layout.
    const measured = this.tracked.map((item) => ({ item, rect: item.el.getBoundingClientRect() }));
    for (const { item, rect } of measured) {
      const near = rect.bottom > -viewport * 0.5 && rect.top < viewport * 1.5;
      // One extra call after leaving, so an effect always settles at its end state.
      if (near || item.wasNear) {
        const travel = rect.height - viewport;
        item.handler({
          top: rect.top,
          height: rect.height,
          viewport,
          pinned: travel > 0 ? clamp01(-rect.top / travel) : rect.top <= 0 ? 1 : 0,
          through: clamp01((viewport - rect.top) / (viewport + rect.height)),
        });
      }
      item.wasNear = near;
    }
  }
}

/** Seeks a paused video to follow a 0..1 progress value, one seek at a time. */
export class VideoScrubber {
  private target = 0;
  private current = 0;
  private frame = 0;

  constructor(private readonly video: HTMLVideoElement) {
    video.pause();
  }

  seek(progress: number): void {
    this.target = clamp01(progress);
    if (!this.frame) this.frame = requestAnimationFrame(this.tick);
  }

  destroy(): void {
    cancelAnimationFrame(this.frame);
  }

  private readonly tick = (): void => {
    this.frame = 0;
    const gap = this.target - this.current;
    this.current = Math.abs(gap) < 0.001 ? this.target : this.current + gap * 0.3;

    const { duration, seeking } = this.video;
    const time = this.current * (duration - 0.05);
    const settled = Number.isFinite(time) && Math.abs(this.video.currentTime - time) < 0.015;
    if (Number.isFinite(time) && !seeking && !settled) this.video.currentTime = time;

    // Keep going until the video has caught up (or its metadata arrives via a later scroll).
    if (this.current !== this.target || (Number.isFinite(time) && !settled)) {
      this.frame = requestAnimationFrame(this.tick);
    }
  };
}
