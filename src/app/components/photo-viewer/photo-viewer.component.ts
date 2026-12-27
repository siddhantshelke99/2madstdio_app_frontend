import { Component, ElementRef, computed, input, signal, viewChild } from '@angular/core';

export interface ViewerPhoto {
  image: string;
  alt: string;
  title: string;
  text: string;
  credit?: string;
}

/** Full-screen photo viewer. The parent keeps a reference and calls `open(index)`. */
@Component({
  selector: 'app-photo-viewer',
  standalone: true,
  template: `
    <dialog #box class="viewer" aria-label="Photo viewer" (click)="onClick($event)" (close)="index.set(-1)" (keydown)="onKey($event)">
      @if (photo(); as p) {
        <div class="viewer-media"><img [src]="p.image" [alt]="p.alt"></div>
        <div class="viewer-bar">
          <div class="viewer-text">
            <h2>{{ p.title }}</h2>
            <p>{{ p.text }}</p>
            @if (p.credit) {
              <p class="viewer-credit">{{ p.credit }}</p>
            }
          </div>
          <div class="viewer-actions">
            @if (photos().length > 1) {
              <span class="viewer-count">{{ index() + 1 }} of {{ photos().length }}</span>
              <button type="button" (click)="step(-1)">Previous</button>
              <button type="button" (click)="step(1)">Next</button>
            }
            <button type="button" (click)="box.close()">Close</button>
          </div>
        </div>
      }
    </dialog>
  `,
  styles: [`
    .viewer { width: 100vw; max-width: none; height: 100vh; height: 100dvh; max-height: none; margin: 0; padding: 0; border: 0; overflow: hidden; background: var(--atelier-ground); color: var(--atelier-ink); font-family: var(--display); }
    .viewer[open] { display: grid; grid-template-rows: minmax(0, 1fr) auto; animation: viewer-in 0.5s cubic-bezier(0.2, 0.8, 0.2, 1); }
    @keyframes viewer-in { from { clip-path: inset(100% 0 0 0); } to { clip-path: inset(0); } }
    .viewer-media { min-height: 0; padding: clamp(12px, 2vw, 32px); }
    img { display: block; width: 100%; height: 100%; object-fit: contain; }
    .viewer-bar { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px 48px; padding: 0 clamp(20px, 4.5vw, 96px) 28px; }
    h2 { margin: 0 0 6px; font: 700 26px/1.15 var(--display); letter-spacing: -0.02em; }
    p { max-width: 46em; margin: 0; color: #a9acb3; font-size: 17px; line-height: 1.5; }
    .viewer-credit { margin-top: 4px; }
    .viewer-actions { display: flex; flex: none; align-items: center; gap: 28px; }
    .viewer-count { color: #a9acb3; font-size: 17px; font-variant-numeric: tabular-nums; }
    button { min-height: 44px; padding: 0; border: 0; background: none; color: inherit; font: 500 17px/1 var(--display); cursor: pointer; }
    button:hover { color: var(--atelier-accent); }
    button:focus-visible { outline: 2px solid var(--atelier-accent); outline-offset: 4px; }
    @media (max-width: 860px) {
      .viewer-bar { flex-direction: column; align-items: flex-start; }
      .viewer-actions { gap: 20px; }
    }
    @media (prefers-reduced-motion: reduce) { .viewer[open] { animation: none; } }
  `],
})
export class PhotoViewerComponent {
  readonly photos = input.required<readonly ViewerPhoto[]>();
  readonly index = signal(-1);
  readonly photo = computed(() => this.photos()[this.index()] ?? null);

  private readonly box = viewChild.required<ElementRef<HTMLDialogElement>>('box');

  open(index: number): void {
    this.index.set(index);
    this.box().nativeElement.showModal();
  }

  step(delta: number): void {
    const count = this.photos().length;
    this.index.update((i) => (i + delta + count) % count);
  }

  onKey(event: KeyboardEvent): void {
    if (event.key === 'ArrowRight') this.step(1);
    else if (event.key === 'ArrowLeft') this.step(-1);
  }

  onClick(event: MouseEvent): void {
    // Only a click on the dialog itself, outside its content, counts as the backdrop.
    if (event.target === this.box().nativeElement) this.box().nativeElement.close();
  }
}
