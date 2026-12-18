import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  signal,
  computed,
  PLATFORM_ID,
  HostListener,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HeaderComponent } from '../../components/header/header.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { SeoService } from '../../services/seo.service';
import { SITE_ORIGIN } from '../../services/seo.config';

export interface AccordionItem {
  id: string | number;
  title: string;
  subtitle: string;
  quote: string;
  credit: string;
  image: string;
  category: string;
}

@Component({
  selector: 'app-gallery-page',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent, FooterComponent],
  template: `
    <app-header></app-header>

    <main class="curtain-gallery-main">
      <div class="curtain-shell">
        <header class="gallery-header">
          <div class="gallery-title-meta">
            <div class="atelier-kicker">
              <span class="atelier-kicker-rule"></span>
              <span>ARCHIVE · {{ currentDataset().length }} STUDIO WORKS</span>
            </div>
            <h1 class="gallery-page-title">Studio &amp; Prototype Archive</h1>
          </div>

          <div class="controls-row">
            <div class="batch-pills" role="tablist" aria-label="Archive Sets">
              @for (batch of totalBatches(); track $index) {
                <button
                  type="button"
                  [class.active]="currentBatch() === $index"
                  (click)="setBatch($index)"
                  class="batch-btn"
                  role="tab"
                  [attr.aria-selected]="currentBatch() === $index">
                  <span>0{{ $index + 1 }} ({{ $index * pageSize + 1 }}–{{ getBatchEnd($index) }})</span>
                </button>
              }
            </div>
          </div>
        </header>
      </div>

      <!-- 5-Column Kinetic Curtain Reveal & Expand Gallery -->
      <section
        class="cont"
        [class.s--inactive]="contInactive()"
        [class.s--el-active]="activeColIndex() !== null"
        [attr.data-cols]="visibleItems().length"
        aria-label="Interactive Studio Curtain Gallery">
        <div class="cont__inner">
          @for (item of visibleItems(); track item.id; let idx = $index) {
            <article
              class="el"
              [class.s--active]="activeColIndex() === idx"
              [style.--bg-url]="'url(' + item.image + ')'"
              (click)="activateColumn(idx)">
              <div class="el__overflow">
                <div class="el__inner">
                  <div class="el__bg" role="img" [attr.aria-label]="item.title + ' — ' + item.subtitle"></div>
                  <div class="el__preview-cont">
                    <span class="el__preview-cat">{{ item.category }}</span>
                    <h2 class="el__heading">{{ item.title }}</h2>
                    <span class="el__preview-sub">{{ item.subtitle }}</span>
                  </div>
                  <div class="el__content" (click)="$event.stopPropagation()">
                    <div class="el__content-topbar">
                      <div class="el__content-meta">
                        <span class="el__meta-code">{{ getGlobalNumber(idx) }} / {{ currentDataset().length }} · {{ item.category }}</span>
                        <span class="el__meta-credit">{{ item.credit }}</span>
                      </div>
                      <button
                        type="button"
                        class="el__fullscreen-pill"
                        (click)="openFullscreen(item, idx)"
                        title="Open Lightbox">
                        <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="square" stroke-linejoin="miter" stroke-width="1.5" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                        </svg>
                        <span>Fullscreen</span>
                      </button>
                    </div>

                    <div class="el__content-bottom">
                      <div class="el__text-block">
                        <h2 class="el__text">{{ item.title }}</h2>
                        <p class="el__subtext">{{ item.subtitle }} — “{{ item.quote }}”</p>
                      </div>
                      <div class="el__step-arrows">
                        <button
                          type="button"
                          class="el__step-btn"
                          (click)="stepExpanded(-1)"
                          aria-label="Previous work">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square">
                            <polyline points="15 18 9 12 15 6"></polyline>
                          </svg>
                        </button>
                        <button
                          type="button"
                          class="el__step-btn"
                          (click)="stepExpanded(1)"
                          aria-label="Next work">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square">
                            <polyline points="9 18 15 12 9 6"></polyline>
                          </svg>
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      class="el__close-btn"
                      (click)="closeColumn($event)"
                      aria-label="Close expanded view"></button>
                  </div>
                </div>
              </div>
              <div class="el__index">
                <div class="el__index-back">{{ getDisplayIndex(idx) }}</div>
                <div class="el__index-front">
                  <div class="el__index-overlay" [attr.data-index]="getDisplayIndex(idx)">{{ getDisplayIndex(idx) }}</div>
                </div>
              </div>
            </article>
          }
        </div>
      </section>

      <div class="curtain-shell">
        <footer class="gallery-nav-footer">
          <div class="nav-info">
            <span class="highlight-text">0{{ visibleItems().length }}</span> OF {{ currentDataset().length }} ARCHIVED BUILDS
            <span class="nav-hint-sep">·</span>
            <span class="nav-hint-copy">CLICK ANY PANEL TO EXPAND</span>
          </div>

          <div class="nav-controls">
            <button
              type="button"
              (click)="prevBatch()"
              [disabled]="currentBatch() === 0"
              class="nav-btn prev">
              Prev Set
            </button>
            <span class="page-indicator">0{{ currentBatch() + 1 }} / 0{{ totalBatches().length }}</span>
            <button
              type="button"
              (click)="nextBatch()"
              [disabled]="currentBatch() === totalBatches().length - 1"
              class="nav-btn next">
              Next Set
            </button>
          </div>
        </footer>
      </div>

      <!-- EDGE-TO-EDGE FULLSCREEN LIGHTBOX MODAL -->
      @if (activeModalItem(); as modal) {
        <div class="fullscreen-modal" role="dialog" aria-modal="true" (click)="closeFullscreen()">
          <div class="modal-backdrop"></div>

          <div class="modal-topbar" (click)="$event.stopPropagation()">
            <div class="modal-meta">
              <span class="modal-index">{{ (modalIndex() + 1) < 10 ? '0' + (modalIndex() + 1) : (modalIndex() + 1) }} / {{ currentDataset().length }} · {{ modal.category }}</span>
              <h2 class="modal-heading">{{ modal.title }}</h2>
              <span class="modal-sub">{{ modal.subtitle }}</span>
            </div>

            <div class="modal-actions">
              <button
                type="button"
                class="modal-action-btn"
                (click)="toggleBrowserFullscreen()"
                title="Toggle Native OS Fullscreen">
                <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="square" stroke-linejoin="miter" stroke-width="1.5" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                </svg>
              </button>
              <button
                type="button"
                class="modal-action-btn close-btn"
                (click)="closeFullscreen()"
                aria-label="Close (ESC)"
                title="Close (ESC)">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
          </div>

          <div class="modal-stage" (click)="$event.stopPropagation()">
            <img [src]="modal.image" [alt]="modal.title" class="modal-img" />

            <button
              type="button"
              class="modal-arrow modal-prev"
              (click)="navigateModal(-1)"
              aria-label="Previous image"
              title="Previous (Left Arrow)">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
            </button>
            <button
              type="button"
              class="modal-arrow modal-next"
              (click)="navigateModal(1)"
              aria-label="Next image"
              title="Next (Right Arrow)">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
          </div>

          <div class="modal-bottom" (click)="$event.stopPropagation()">
            <p class="modal-quote">“{{ modal.quote }}”</p>
            <div class="modal-credit-hints">
              <span class="modal-credit">{{ modal.credit }}</span>
              <span class="modal-kb-hints">[←] [→] Navigate · [ESC] Close</span>
            </div>
          </div>
        </div>
      }
    </main>
    <app-footer></app-footer>
  `,
  styles: [`
    :host {
      display: block;
      background-color: #0A0B0D;
      color: #F3F2EE;
      min-height: 100vh;
      font-family: 'Neurial Grotesk', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
    }

    .curtain-gallery-main {
      position: relative;
      min-height: 100vh;
      padding-top: 92px;
      padding-bottom: 32px;
      overflow-x: hidden;
      display: flex;
      flex-direction: column;
      background: #0A0B0D;
    }

    .curtain-shell {
      width: 100%;
      max-width: 1440px;
      margin: 0 auto;
      padding: 0 5vw;
      box-sizing: border-box;
    }

    .gallery-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      flex-wrap: wrap;
      gap: 20px;
      padding-bottom: 16px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }

    .gallery-page-title {
      font-size: clamp(24px, 3vw, 34px);
      font-weight: 700;
      letter-spacing: -0.025em;
      color: #F3F2EE;
      margin: 8px 0 0;
    }

    .batch-pills {
      display: inline-flex;
      gap: 6px;
      flex-wrap: wrap;
    }
    .batch-btn {
      background: #121418;
      border: 1px solid rgba(255, 255, 255, 0.08);
      color: #8E929B;
      padding: 8px 14px;
      border-radius: 2px;
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.08em;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .batch-btn.active {
      background: #F3F2EE;
      border-color: #F3F2EE;
      color: #0A0B0D;
    }
    .batch-btn:hover:not(.active) {
      border-color: rgba(255, 255, 255, 0.22);
      color: #F3F2EE;
    }

    /* ── 5-Column Kinetic Curtain Reveal Stage ─────────────────────────────── */
    .cont {
      position: relative;
      overflow: hidden !important;
      height: clamp(500px, calc(100vh - 240px), 740px) !important;
      min-height: 0 !important;
      max-width: 1440px;
      width: 100%;
      margin: 0 auto;
      padding: 20px 5vw 66px;
      display: block !important;
      box-sizing: border-box;
    }

    .cont__inner {
      position: relative;
      height: 100%;
      width: 100%;
      container-type: inline-size;
    }

    .cont__inner:hover .el__bg::after {
      opacity: 1;
    }

    .el {
      position: absolute;
      left: 0;
      top: 0;
      width: 19.2%;
      height: 100%;
      background: #121418;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 2px;
      transition: transform 0.6s 0.7s, width 0.7s, opacity 0.6s 0.7s, z-index 0s 1.3s, border-color 0.25s ease;
      will-change: transform, width, opacity;
      box-sizing: border-box;
    }

    .el:not(.s--active) {
      cursor: pointer;
    }

    .el__overflow {
      overflow: hidden;
      position: relative;
      height: 100%;
      width: 100%;
    }

    .el__inner {
      overflow: hidden;
      position: relative;
      height: 100%;
      width: 100%;
      transition: transform 1s cubic-bezier(0.22, 1, 0.36, 1);
      transform: translate3d(0, 0, 0);
    }

    .cont.s--inactive .el__inner {
      transform: translate3d(0, 100%, 0);
    }

    /* Always stays exact stage width (100cqw of .cont__inner) before and after column expansion */
    .el__bg {
      position: relative;
      width: 100cqw;
      height: 100%;
      transition: transform 0.6s 0.7s;
      will-change: transform;
    }

    .el__bg::before {
      content: "";
      position: absolute;
      left: 0;
      top: -5%;
      width: 100%;
      height: 110%;
      background-image: var(--bg-url);
      background-size: cover;
      background-position: center center;
      transition: transform 1s cubic-bezier(0.22, 1, 0.36, 1);
      transform: translate3d(0, 0, 0) scale(1);
    }

    .cont.s--inactive .el__bg::before {
      transform: translate3d(0, -100%, 0) scale(1.2);
    }

    .el.s--active .el__bg::before {
      transition: transform 0.8s;
      transform: scale(1.03);
    }

    .el__bg::after {
      content: "";
      z-index: 1;
      position: absolute;
      left: 0;
      top: 0;
      width: 100%;
      height: 100%;
      background: linear-gradient(
        180deg,
        rgba(10, 11, 13, 0.35) 0%,
        rgba(10, 11, 13, 0.12) 45%,
        rgba(10, 11, 13, 0.78) 100%
      );
      opacity: 0.45;
      transition: opacity 0.45s ease;
    }

    .cont.s--el-active .el__bg::after {
      transition: opacity 0.5s 1.3s;
      opacity: 1 !important;
      background: linear-gradient(
        180deg,
        rgba(10, 11, 13, 0.55) 0%,
        rgba(10, 11, 13, 0.08) 38%,
        rgba(10, 11, 13, 0.88) 88%,
        rgba(10, 11, 13, 0.94) 100%
      );
    }

    .el:hover .el__bg::after {
      opacity: 0.15;
    }

    .el__preview-cont {
      z-index: 2;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      text-align: center;
      padding: 20px 14px;
      position: absolute;
      left: 0;
      top: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      transition: all 0.35s 1.15s;
    }

    .cont.s--inactive .el__preview-cont {
      opacity: 0;
      transform: translateY(10px);
    }

    .cont.s--el-active .el__preview-cont {
      opacity: 0;
      transform: translateY(30px);
      transition: all 0.45s;
    }

    .el__preview-cat {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 9.5px;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: #ff4d1c;
      background: rgba(10, 11, 13, 0.82);
      border: 1px solid rgba(255, 77, 28, 0.35);
      padding: 3px 8px;
      border-radius: 2px;
      margin-bottom: 10px;
    }

    .cont .el__heading {
      color: #F3F2EE !important;
      text-transform: uppercase;
      font-size: clamp(13px, 1.15vw, 16px) !important;
      font-weight: 700 !important;
      letter-spacing: 0.06em !important;
      line-height: 1.25 !important;
      margin: 0;
      text-shadow: 0 2px 14px rgba(0, 0, 0, 0.75);
    }

    .el__preview-sub {
      margin-top: 6px;
      font-size: 11px;
      color: rgba(243, 242, 238, 0.72);
      text-shadow: 0 1px 10px rgba(0, 0, 0, 0.85);
    }

    .el__content {
      z-index: -1;
      position: absolute;
      left: 0;
      top: 0;
      width: 100%;
      height: 100%;
      padding: 28px 34px;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      opacity: 0;
      pointer-events: none;
      transition: all 0.1s;
    }

    .el.s--active .el__content {
      z-index: 4;
      opacity: 1;
      pointer-events: auto;
      transition: all 0.45s 1.35s;
    }

    .el__content-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding-right: 76px;
    }

    .el__content-meta {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .el__meta-code {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 11px;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: #ff4d1c;
    }

    .el__meta-credit {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 11px;
      color: rgba(243, 242, 238, 0.78);
    }

    .el__fullscreen-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: rgba(10, 11, 13, 0.85);
      border: 1px solid rgba(255, 255, 255, 0.18);
      color: #F3F2EE;
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 10.5px;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      padding: 8px 14px;
      border-radius: 2px;
      cursor: pointer;
      transition: border-color 0.2s ease, background 0.2s ease;
    }
    .el__fullscreen-pill:hover {
      background: #ff4d1c;
      border-color: #ff4d1c;
      color: #FFFFFF;
    }

    .el__content-bottom {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 24px;
    }

    .el__text-block {
      max-width: 720px;
    }

    .cont .el__text {
      text-transform: uppercase;
      font-size: clamp(22px, 2.8vw, 38px) !important;
      font-weight: 700 !important;
      letter-spacing: -0.02em !important;
      line-height: 1.08 !important;
      color: #F3F2EE !important;
      margin: 0 0 8px;
    }

    .el__subtext {
      font-size: 14px;
      line-height: 1.55;
      color: rgba(243, 242, 238, 0.82);
      margin: 0;
    }

    .el__step-arrows {
      display: inline-flex;
      gap: 8px;
      flex-shrink: 0;
    }

    .el__step-btn {
      width: 40px;
      height: 40px;
      background: rgba(10, 11, 13, 0.85);
      border: 1px solid rgba(255, 255, 255, 0.18);
      border-radius: 2px;
      color: #F3F2EE;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: border-color 0.2s ease, background 0.2s ease;
    }
    .el__step-btn:hover {
      background: #ff4d1c;
      border-color: #ff4d1c;
      color: #FFFFFF;
    }

    /* Animated 2-Line Close X matching pasted pen */
    .el__close-btn {
      z-index: -1;
      position: absolute;
      right: 18px;
      top: 18px;
      width: 48px;
      height: 48px;
      background: transparent;
      border: none;
      opacity: 0;
      pointer-events: none;
      transition: all 0s 0.45s;
      cursor: pointer;
    }

    .el.s--active .el__close-btn {
      z-index: 6;
      opacity: 1;
      pointer-events: auto;
      transition: all 0s 1.35s;
    }

    .el__close-btn::before,
    .el__close-btn::after {
      content: "";
      position: absolute;
      left: 0;
      top: 50%;
      width: 100%;
      height: 3px;
      margin-top: -1.5px;
      background: #F3F2EE;
      opacity: 0;
      transition: opacity 0s, background 0.2s ease;
    }

    .el.s--active .el__close-btn::before,
    .el.s--active .el__close-btn::after {
      opacity: 1;
    }

    .el__close-btn:hover::before,
    .el__close-btn:hover::after {
      background: #ff4d1c;
    }

    .el__close-btn::before {
      transform: rotate(45deg) translateX(100%);
    }
    .el.s--active .el__close-btn::before {
      transition: transform 0.3s 1.35s cubic-bezier(0.72, 0.09, 0.32, 1.57), opacity 0s 1.35s, background 0.2s ease;
      transform: rotate(45deg) translateX(0);
    }

    .el__close-btn::after {
      transform: rotate(-45deg) translateX(100%);
    }
    .el.s--active .el__close-btn::after {
      transition: transform 0.3s 1.5s cubic-bezier(0.72, 0.09, 0.32, 1.57), opacity 0s 1.35s, background 0.2s ease;
      transform: rotate(-45deg) translateX(0);
    }

    /* Rolling Number Index along Bottom Edge */
    .el__index {
      overflow: hidden;
      position: absolute;
      left: 0;
      bottom: -66px;
      width: 100%;
      height: 100%;
      min-height: 220px;
      text-align: center;
      font-family: 'Neurial Grotesk', system-ui, sans-serif;
      font-size: clamp(90px, 14vw, 190px);
      line-height: 0.85;
      font-weight: 700;
      pointer-events: none;
      transition: transform 0.5s, opacity 0.3s 1.4s;
      transform: translate3d(0, 1vw, 0);
    }

    .el:hover .el__index {
      transform: translate3d(0, 0, 0);
    }

    .cont.s--el-active .el__index {
      transition: transform 0.5s, opacity 0.3s;
      opacity: 0;
    }

    .el__index-back,
    .el__index-front {
      position: absolute;
      left: 0;
      bottom: 0;
      width: 100%;
    }

    .el__index-back {
      color: #2f3840;
      opacity: 0;
      transition: opacity 0.25s 0.25s;
    }

    .el:hover .el__index-back {
      transition: opacity 0.25s;
      opacity: 1;
    }

    .el__index-overlay {
      overflow: hidden;
      position: relative;
      transform: translate3d(0, 100%, 0);
      transition: transform 0.5s 0.1s;
      color: transparent;
    }

    .el__index-overlay::before {
      content: attr(data-index);
      position: absolute;
      left: 0;
      bottom: 0;
      width: 100%;
      height: 100%;
      color: #F3F2EE;
      transform: translate3d(0, -100%, 0);
      transition: transform 0.5s 0.1s;
    }

    .el:hover .el__index-overlay {
      transform: translate3d(0, 0, 0);
    }

    .el:hover .el__index-overlay::before {
      transform: translate3d(0, 0, 0);
    }

    /* 5 Column Positions + Reverse Parallax Slices (19.2% column width, 1% gaps) */
    .el:nth-child(1) {
      transform: translate3d(0%, 0, 0);
      transform-origin: 50% 50%;
    }
    .el:nth-child(1) .el__inner { transition-delay: 0s; }
    .el:nth-child(1) .el__bg { transform: translate3d(0cqw, 0, 0); }
    .el:nth-child(1) .el__bg::before { transition-delay: 0s; }

    .el:nth-child(2) {
      transform: translate3d(105.208333%, 0, 0);
      transform-origin: 155.208333% 50%;
    }
    .el:nth-child(2) .el__inner { transition-delay: 0.1s; }
    .el:nth-child(2) .el__bg { transform: translate3d(-20.2cqw, 0, 0); }
    .el:nth-child(2) .el__bg::before { transition-delay: 0.1s; }

    .el:nth-child(3) {
      transform: translate3d(210.416667%, 0, 0);
      transform-origin: 260.416667% 50%;
    }
    .el:nth-child(3) .el__inner { transition-delay: 0.2s; }
    .el:nth-child(3) .el__bg { transform: translate3d(-40.4cqw, 0, 0); }
    .el:nth-child(3) .el__bg::before { transition-delay: 0.2s; }

    .el:nth-child(4) {
      transform: translate3d(315.625%, 0, 0);
      transform-origin: 365.625% 50%;
    }
    .el:nth-child(4) .el__inner { transition-delay: 0.3s; }
    .el:nth-child(4) .el__bg { transform: translate3d(-60.6cqw, 0, 0); }
    .el:nth-child(4) .el__bg::before { transition-delay: 0.3s; }

    .el:nth-child(5) {
      transform: translate3d(420.833333%, 0, 0);
      transform-origin: 470.833333% 50%;
    }
    .el:nth-child(5) .el__inner { transition-delay: 0.4s; }
    .el:nth-child(5) .el__bg { transform: translate3d(-80.8cqw, 0, 0); }
    .el:nth-child(5) .el__bg::before { transition-delay: 0.4s; }

    .cont.s--el-active .el:not(.s--active) {
      opacity: 0;
      pointer-events: none;
      transition: transform 0.95s, opacity 0.95s;
    }
    .cont.s--el-active .el:nth-child(1):not(.s--active) { transform: scale(0.5) translate3d(0%, 0, 0); }
    .cont.s--el-active .el:nth-child(2):not(.s--active) { transform: scale(0.5) translate3d(105.208333%, 0, 0); }
    .cont.s--el-active .el:nth-child(3):not(.s--active) { transform: scale(0.5) translate3d(210.416667%, 0, 0); }
    .cont.s--el-active .el:nth-child(4):not(.s--active) { transform: scale(0.5) translate3d(315.625%, 0, 0); }
    .cont.s--el-active .el:nth-child(5):not(.s--active) { transform: scale(0.5) translate3d(420.833333%, 0, 0); }

    .el:hover:not(.s--active) {
      border-color: rgba(255, 77, 28, 0.55);
    }

    .el.s--active {
      z-index: 5;
      width: 100%;
      transform: translate3d(0, 0, 0);
      border-color: rgba(255, 77, 28, 0.35);
      transition: transform 0.6s, width 0.7s 0.7s, z-index 0s;
    }

    .el.s--active .el__bg {
      transform: translate3d(0, 0, 0);
      transition: transform 0.6s;
    }

    .el.s--active .el__bg::before {
      transition-delay: 0.6s;
    }

    @media (min-width: 861px) {
      .cont[data-cols="4"] .el:not(.s--active) {
        width: 24.25%;
      }
      .cont[data-cols="4"] .el:nth-child(1):not(.s--active) {
        transform: translate3d(0%, 0, 0);
        transform-origin: 50% 50%;
      }
      .cont[data-cols="4"] .el:nth-child(1):not(.s--active) .el__bg { transform: translate3d(0cqw, 0, 0); }

      .cont[data-cols="4"] .el:nth-child(2):not(.s--active) {
        transform: translate3d(104.123711%, 0, 0);
        transform-origin: 154.123711% 50%;
      }
      .cont[data-cols="4"] .el:nth-child(2):not(.s--active) .el__bg { transform: translate3d(-25.25cqw, 0, 0); }

      .cont[data-cols="4"] .el:nth-child(3):not(.s--active) {
        transform: translate3d(208.247423%, 0, 0);
        transform-origin: 258.247423% 50%;
      }
      .cont[data-cols="4"] .el:nth-child(3):not(.s--active) .el__bg { transform: translate3d(-50.5cqw, 0, 0); }

      .cont[data-cols="4"] .el:nth-child(4):not(.s--active) {
        transform: translate3d(312.371134%, 0, 0);
        transform-origin: 362.371134% 50%;
      }
      .cont[data-cols="4"] .el:nth-child(4):not(.s--active) .el__bg { transform: translate3d(-75.75cqw, 0, 0); }

      .cont[data-cols="4"].s--el-active .el:nth-child(1):not(.s--active) { transform: scale(0.5) translate3d(0%, 0, 0); }
      .cont[data-cols="4"].s--el-active .el:nth-child(2):not(.s--active) { transform: scale(0.5) translate3d(104.123711%, 0, 0); }
      .cont[data-cols="4"].s--el-active .el:nth-child(3):not(.s--active) { transform: scale(0.5) translate3d(208.247423%, 0, 0); }
      .cont[data-cols="4"].s--el-active .el:nth-child(4):not(.s--active) { transform: scale(0.5) translate3d(312.371134%, 0, 0); }

      .cont[data-cols="3"] .el:not(.s--active) { width: 32.6667%; }
      .cont[data-cols="3"] .el:nth-child(1):not(.s--active) { transform: translate3d(0%, 0, 0); transform-origin: 50% 50%; }
      .cont[data-cols="3"] .el:nth-child(1):not(.s--active) .el__bg { transform: translate3d(0cqw, 0, 0); }
      .cont[data-cols="3"] .el:nth-child(2):not(.s--active) { transform: translate3d(103.061224%, 0, 0); transform-origin: 153.061224% 50%; }
      .cont[data-cols="3"] .el:nth-child(2):not(.s--active) .el__bg { transform: translate3d(-33.6667cqw, 0, 0); }
      .cont[data-cols="3"] .el:nth-child(3):not(.s--active) { transform: translate3d(206.122449%, 0, 0); transform-origin: 256.122449% 50%; }
      .cont[data-cols="3"] .el:nth-child(3):not(.s--active) .el__bg { transform: translate3d(-67.3333cqw, 0, 0); }

      .cont[data-cols="2"] .el:not(.s--active) { width: 49.5%; }
      .cont[data-cols="2"] .el:nth-child(1):not(.s--active) { transform: translate3d(0%, 0, 0); transform-origin: 50% 50%; }
      .cont[data-cols="2"] .el:nth-child(1):not(.s--active) .el__bg { transform: translate3d(0cqw, 0, 0); }
      .cont[data-cols="2"] .el:nth-child(2):not(.s--active) { transform: translate3d(102.020202%, 0, 0); transform-origin: 152.020202% 50%; }
      .cont[data-cols="2"] .el:nth-child(2):not(.s--active) .el__bg { transform: translate3d(-50.5cqw, 0, 0); }
      .cont[data-cols="2"].s--el-active .el:nth-child(1):not(.s--active) { transform: scale(0.5) translate3d(0%, 0, 0); }
      .cont[data-cols="2"].s--el-active .el:nth-child(2):not(.s--active) { transform: scale(0.5) translate3d(102.020202%, 0, 0); }

      .cont[data-cols="1"] .el:not(.s--active) { width: 100%; }
      .cont[data-cols="1"] .el:nth-child(1):not(.s--active) { transform: translate3d(0%, 0, 0); transform-origin: 50% 50%; }
      .cont[data-cols="1"] .el:nth-child(1):not(.s--active) .el__bg { transform: translate3d(0cqw, 0, 0); }
    }

    .gallery-nav-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      margin-top: 8px;
      padding: 14px 18px;
      background: #121418;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 2px;
    }
    .nav-info {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 11px;
      letter-spacing: 0.12em;
      color: #8E929B;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .highlight-text {
      color: #ff4d1c;
      font-weight: 700;
    }
    .nav-hint-sep {
      opacity: 0.4;
    }
    .nav-hint-copy {
      color: rgba(243, 242, 238, 0.55);
    }
    .nav-controls {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .nav-btn {
      background: #0A0B0D;
      border: 1px solid rgba(255, 255, 255, 0.14);
      color: #F3F2EE;
      padding: 8px 14px;
      border-radius: 2px;
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 11px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      cursor: pointer;
      transition: border-color 0.2s ease, background 0.2s ease;
    }
    .nav-btn:hover:not(:disabled) {
      background: #ff4d1c;
      border-color: #ff4d1c;
      color: #FFFFFF;
    }
    .nav-btn:disabled {
      opacity: 0.35;
      cursor: not-allowed;
    }
    .page-indicator {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 11px;
      color: #8E929B;
      font-variant-numeric: tabular-nums;
    }

    @media (max-width: 860px) {
      .curtain-gallery-main {
        padding-top: 84px;
      }
      .cont {
        height: auto !important;
        padding: 16px 5vw 20px;
      }
      .cont__inner {
        display: flex;
        flex-direction: column;
        gap: 12px;
        height: auto;
      }
      .el,
      .el:nth-child(n) {
        position: relative;
        width: 100%;
        height: 180px;
        transform: none !important;
        opacity: 1 !important;
        transition: height 0.45s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.25s ease;
      }
      .cont.s--el-active .el:not(.s--active) {
        display: none;
      }
      .el.s--active {
        height: 440px;
      }
      .el__bg,
      .el:nth-child(n) .el__bg {
        width: 100%;
        transform: none !important;
      }
      .el__index {
        display: none;
      }
      .cont .el__heading {
        font-size: 16px !important;
      }
      .cont .el__text {
        font-size: 20px !important;
      }
      .el__content {
        padding: 18px 20px;
      }
      .el.s--active .el__content {
        transition: opacity 0.3s 0.2s;
      }
      .el__close-btn {
        top: 12px;
        right: 12px;
        width: 36px;
        height: 36px;
      }
      .el.s--active .el__close-btn {
        transition: all 0s 0.1s;
      }
      .el.s--active .el__close-btn::before {
        transition: transform 0.25s 0.15s ease, opacity 0s;
      }
      .el.s--active .el__close-btn::after {
        transition: transform 0.25s 0.25s ease, opacity 0s;
      }
      .el__content-topbar {
        padding-right: 48px;
        flex-direction: column;
        align-items: flex-start;
      }
      .el__content-bottom {
        flex-direction: column;
        align-items: flex-start;
      }
    }

    /* Fullscreen Lightbox Modal */
    .fullscreen-modal {
      position: fixed;
      inset: 0;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      align-items: center;
      padding: 24px 4vw;
      box-sizing: border-box;
    }
    .modal-backdrop {
      position: absolute;
      inset: 0;
      background: rgba(10, 11, 13, 0.96);
      z-index: 1;
    }
    .modal-topbar {
      position: relative;
      z-index: 10;
      width: 100%;
      max-width: 1280px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 14px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    .modal-meta {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .modal-index {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 10.5px;
      letter-spacing: 0.16em;
      color: #ff4d1c;
      text-transform: uppercase;
    }
    .modal-heading {
      font-size: 20px;
      font-weight: 700;
      color: #F3F2EE;
      margin: 0;
    }
    .modal-sub {
      font-size: 12px;
      color: #8E929B;
    }
    .modal-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .modal-action-btn {
      width: 38px;
      height: 38px;
      border-radius: 2px;
      background: #121418;
      border: 1px solid rgba(255, 255, 255, 0.14);
      color: #F3F2EE;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }
    .modal-action-btn:hover {
      background: #ff4d1c;
      border-color: #ff4d1c;
      color: #FFFFFF;
    }

    .modal-stage {
      position: relative;
      z-index: 10;
      width: 100%;
      max-width: 1280px;
      height: calc(100vh - 220px);
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    .modal-img {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
      border-radius: 2px;
      user-select: none;
    }

    .modal-arrow {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      width: 44px;
      height: 44px;
      border-radius: 2px;
      background: rgba(18, 20, 24, 0.9);
      border: 1px solid rgba(255, 255, 255, 0.16);
      color: #F3F2EE;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      z-index: 20;
    }
    .modal-arrow:hover {
      background: #ff4d1c;
      border-color: #ff4d1c;
      color: #FFFFFF;
    }
    .modal-prev { left: 14px; }
    .modal-next { right: 14px; }

    .modal-bottom {
      position: relative;
      z-index: 10;
      width: 100%;
      max-width: 1280px;
      padding-top: 14px;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
    }
    .modal-quote {
      font-size: 14px;
      color: #F3F2EE;
      margin: 0 0 6px 0;
    }
    .modal-credit-hints {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
    }
    .modal-credit {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 11px;
      color: #ff4d1c;
    }
    .modal-kb-hints {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 10.5px;
      letter-spacing: 0.12em;
      color: #8E929B;
      text-transform: uppercase;
    }
  `],
})
export class GalleryComponent implements OnInit, OnDestroy {
  private platformId = inject(PLATFORM_ID);
  private seo = inject(SeoService);
  private isBrowser = isPlatformBrowser(this.platformId);

  /** Starts true briefly so staggered curtain animation sweeps down on load & batch swap. */
  contInactive = signal<boolean>(true);
  activeColIndex = signal<number | null>(null);
  private revealTimer: any = null;

  /** 5 expanding curtain columns per set matching the 5-panel stage animation. */
  readonly pageSize = 5;
  currentBatch = signal<number>(0);

  // Edge-to-Edge Fullscreen Lightbox Modal
  activeModalItem = signal<AccordionItem | null>(null);
  modalIndex = signal<number>(0);

  // Automotive Studio Prototypes & Clay Sculpting Projects
  studioItems: AccordionItem[] = [
    {
      id: 's1',
      title: 'New JAWA 42 In Production',
      subtitle: 'Full Scale Working Custom Build',
      quote: 'Innovate relentlessly. Every line on this machine is hand-carved in clay before freezing.',
      credit: 'R Donshong Koren & 2NOMADS Workshop',
      image: '/media/gallery/jawa42-custom-profile.jpg',
      category: 'Prototype Show',
    },
    {
      id: 's3',
      title: 'BSA Bobber 1:1 Clay Process by 2NOMADS',
      subtitle: 'Hand-Crafted Prototype Turntable',
      quote: 'Precision gold pinstripe tail and cantilever saddle on full motorcycle show stand.',
      credit: '2NOMADS Fabrication Team',
      image: '/media/gallery/bsa-bobber-350-show.jpg',
      category: 'Show Build',
    },
    {
      id: 's4',
      title: 'Maxi EV Scooter',
      subtitle: 'In-House Urban EV Platform',
      quote: 'Aerodynamic crimson front fairing and exposed trellis chassis designed from scratch.',
      credit: 'Maxi Studio Project',
      image: '/media/gallery/oneaxi-electric-scooter-studio.jpg',
      category: 'EV Mobility',
    },
    {
      id: 's5',
      title: '1:1 scale New JAWA 42 Clay Model',
      subtitle: 'Traditional Automotive Layout',
      quote: 'Full-scale orthographic blueprint line transfer defining key feature lines.',
      credit: 'Academy Studio Modellers',
      image: '/media/gallery/clay-bike-full-tape-blueprint.jpg',
      category: 'Design Tape',
    },
    {
      id: 's6',
      title: 'Lykan Hypersport Front DRL',
      subtitle: 'Hypercar Clay Surface Validation',
      quote: 'Sharp titanium shoulder character lines sculpted by hand in high-density styling clay.',
      credit: 'Studio Modellers',
      image: '/media/gallery/lykan-hypersport-front-drl.jpg',
      category: 'Class-A Surface',
    },
    {
      id: 's7',
      title: 'Shelby Cobra 427',
      subtitle: '1:1 Full Scale Aluminum & Clay',
      quote: 'Guardsman Blue with Le Mans racing stripes recreated through accurate coordinate points.',
      credit: '2NOMADS Heritage Build',
      image: '/media/gallery/shelby-cobra-427-making.jpg',
      category: 'Iconic Classic',
    },
    {
      id: 's8',
      title: 'New Ambassador Clay Model',
      subtitle: 'Styling Coordinate Inspection',
      quote: 'Legendary sports icon reviewing passenger car scale proportions at the coordinate bridge.',
      credit: 'Automotive Styling Directors',
      image: '/media/gallery/kapil-dev-clay-car-review.jpg',
      category: 'OEM Review',
    },
    {
      id: 's9',
      title: 'Lykan Hypersport Wind Tunnel',
      subtitle: 'Aerodynamic Smoke Flow Reveal',
      quote: 'Full vehicle smoke flow test verifying airflow across the rear wing and diffusers.',
      credit: 'W Motors & Aerodynamics Lab',
      image: '/media/gallery/lykan-hypersport-rear-smoke.jpg',
      category: 'Wind Tunnel',
    },
    {
      id: 's10',
      title: 'Ducati Panigale Thermocol Model',
      subtitle: 'Mounted on Testing Turntable Jig',
      quote: 'Hand-sculpted fairing buck aligned on multi-axis coordinate tooling table.',
      credit: '2NOMADS Prototyping',
      image: '/media/gallery/motorcycle-aero-buck-jig.jpg',
      category: 'Prototyping',
    },
    {
      id: 's11',
      title: 'New JAWA 42 Bobbed Tail View',
      subtitle: 'Custom AVL Exhaust & Clean Frame',
      quote: 'Stripped back bobber profile combining classic heritage with sharp modern attitude.',
      credit: 'Koren Custom Build',
      image: '/media/gallery/jawa42-custom-rear.jpg',
      category: 'Custom Motorcycle',
    },
    {
      id: 's15',
      title: 'BSA Bobber',
      subtitle: 'Mirror-Gloss Deep Finish',
      quote: 'Refined fuel tank knee indents and polished 1903 engine casing details.',
      credit: 'Paint & Finish Studio',
      image: '/media/gallery/bsa-tank-engine-detail.jpg',
      category: 'Detail Craft',
    },
    {
      id: 's16',
      title: 'Clay Saddle & Side Cover',
      subtitle: 'Hand-Smoothed Radius Transitions',
      quote: 'Sculpting ergonomic contact points where rider and chassis harmonize.',
      credit: '2NOMADS Design Lab',
      image: '/media/gallery/clay-saddle-sidepanel-craft.jpg',
      category: 'Ergonomics',
    },
    {
      id: 's17',
      title: 'New JAWA 42 Three-Quarter View',
      subtitle: 'Dynamic Road Stance',
      quote: 'Aggressive lowered stance with inverted fork geometry ready for street testing.',
      credit: 'Donshong Koren',
      image: '/media/gallery/jawa42-custom-threequarter.jpg',
      category: 'Custom Motorcycle',
    },
    {
      id: 's18',
      title: 'BSA Bobber Floating Saddle',
      subtitle: 'Diamond Quilted Alcantara Seat',
      quote: 'Cantilevered single saddle floating cleanly above the minimalist rear bobber fender.',
      credit: 'Bespoke Upholstery',
      image: '/media/gallery/bsa-bobber-saddle-tail.jpg',
      category: 'Detail Craft',
    },
    {
      id: 's19',
      title: '1:1 Shelby Cobra 427 Assembly',
      subtitle: 'Studio Team Build & Student Mentorship',
      quote: 'Hands-on fabrication: students and master technicians bringing classic roadster proportions to life.',
      credit: '2NOMADS Prototyping Workshop',
      image: '/media/gallery/shelby-cobra-assembly-team.jpg',
      category: '1:1 Prototype',
    },
    {
      id: 's20',
      title: 'Full-Scale Clay Model DB11',
      subtitle: 'Three Modellers Hand-Surfacing',
      quote: 'Precision sweeps carving shoulder lines across a full-size automotive clay coupe.',
      credit: 'Automotive Styling Studio',
      image: '/media/gallery/full-scale-clay-coupe-studio.jpg',
      category: 'Clay Craft',
    },
    {
      id: 's21',
      title: 'Digital Design Studio & 3D Lab',
      subtitle: 'CAD Surfacing & Prototyping Bay',
      quote: 'The creative hub in Pune where computational styling meets physical model crafting.',
      credit: '2NOMADS Studio HQ',
      image: '/media/gallery/studio-13.jpg',
      category: 'Studio Bay',
    },
    {
      id: 's22',
      title: 'Sports Coupe Marker Concept Sketch',
      subtitle: 'Initial Form Ideation',
      quote: 'Fast marker strokes capturing velocity, aerodynamic tension, and balanced stance.',
      credit: 'R. Donshong Koren',
      image: '/media/gallery/td-paper-sketch.jpg',
      category: 'Design Sketch',
    },
    {
      id: 's24',
      title: 'Motorcycle Tank Clay Development',
      subtitle: 'Knee Recess Ergonomics',
      quote: 'Shaping tank volume for rider connection and muscular front stance.',
      credit: 'Prototype Fabrication',
      image: '/media/gallery/work-10.jpg',
      category: 'Ergonomics',
    },
    {
      id: 's25',
      title: 'Studio Fabrication & Tooling Shop',
      subtitle: 'Heavy Machinery & Metal Bench',
      quote: 'From steel armature framing to composite layups, our workshop builds working show hardware.',
      credit: 'Workshop Engineers',
      image: '/media/gallery/studio-10.jpg',
      category: 'Workshop',
    },
    {
      id: 's26',
      title: 'Concept Vehicle Body Shell',
      subtitle: 'Lightweight Monocoque Craft',
      quote: 'Structural mockup testing vehicle packaging, ingress ergonomics, and surface lines.',
      credit: 'Prototyping Bay',
      image: '/media/gallery/work-21.jpg',
      category: 'Mockup Build',
    },
    {
      id: 's27',
      title: 'Dual-Screen Digital Sculpting',
      subtitle: 'Class-A Surface Alignment',
      quote: 'Seamless handover between NURBS digital surfacing and physical coordinate milling.',
      credit: 'Digital Modellers',
      image: '/media/gallery/studio-16.jpg',
      category: 'Digital Lab',
    },
    {
      id: 's28',
      title: 'Scale Convertible Concept Model',
      subtitle: 'Aero Form Proportion Study',
      quote: 'Windshield frame contrast and sculpted rear haunches in high-density styling clay.',
      credit: 'Academy Studio',
      image: '/media/gallery/work-22.jpg',
      category: 'Scale Model',
    },
    {
      id: 's29',
      title: 'Industrial Clay Heating Oven',
      subtitle: 'Material Conditioning Station',
      quote: 'Strict temperature control keeping styling clay at optimal working plasticity for shaping.',
      credit: 'Clay Lab',
      image: '/media/gallery/studio-19.jpg',
      category: 'Tooling',
    },
    {
      id: 's30',
      title: '3D Additive Print Farm',
      subtitle: 'Rapid Prototype Verification',
      quote: 'Overnight SLA and FDM prototyping turning digital concepts into tangible test components.',
      credit: 'Additive Lab',
      image: '/media/gallery/studio-20.jpg',
      category: 'Additive Lab',
    },
    {
      id: 's31',
      title: '1:1 Sports Coupe Foam & Tape Buck',
      subtitle: 'Coordinate Grid Section Layout',
      quote: 'Full-scale sculpted foam master mapped with red proportion tape lines before final clay surfacing.',
      credit: '2NOMADS Studio Floor',
      image: '/media/gallery/db11-foam-tape-buck.jpg',
      category: 'Buck Layout',
    },
    {
      id: 's32',
      title: '1:1 Clay Coupe Rear Elevation',
      subtitle: 'Diffuser & Taillight Cavity Sculpting',
      quote: 'Symmetric rear haunch refinement, recessed lamp pockets, and dual exhaust integration in full-size clay.',
      credit: 'Exterior Clay Team',
      image: '/media/gallery/db11-clay-rear-elevation.jpg',
      category: 'Clay Craft',
    },
    {
      id: 's33',
      title: 'Clay Wing Mirror & Door Shutline',
      subtitle: 'Precision Parting-Line Detailing',
      quote: 'Crisp crease breaks and aerodynamic wing mirror housings hand-cut with steel slicker blades.',
      credit: 'Exterior Clay Team',
      image: '/media/gallery/clay-coupe-mirror-detail.jpg',
      category: 'Detail Craft',
    },
    {
      id: 's34',
      title: 'Multi-Platform Scale Clay Fleet',
      subtitle: '1:4 & 1:5 Proportion Studies',
      quote: 'SUV, sedan, commercial cab, and hypercar scale bucks evaluated side by side across studio benches.',
      credit: '2NOMADS Studio & Academy',
      image: '/media/gallery/scale-clay-fleet-studio.jpg',
      category: 'Scale Models',
    },
    {
      id: 's35',
      title: 'Luxury Marine Deck & Cabin Prototype',
      subtitle: 'Scale Interior & Upholstery Study',
      quote: 'Teak-decked hull cockpit, marine bolster seating, and custom stainless transom detailing built to scale.',
      credit: 'Industrial Prototyping Bay',
      image: '/media/gallery/marine-yacht-interior-model.jpg',
      category: 'Marine Design',
    },
    {
      id: 's36',
      title: 'Superbike Fairing Overhead Study',
      subtitle: 'Ergonomic Tank & Nose Aero Buck',
      quote: 'Overhead geometry review validating knee-pocket sculpting, air-box intakes, and sculpted windscreen transition.',
      credit: 'Two-Wheeler Styling Floor',
      image: '/media/gallery/ducati-buck-overhead-study.jpg',
      category: 'Prototyping',
    },
    {
      id: 's37',
      title: 'Additive Print & Resin Cure Lab',
      subtitle: '16K SLA & Multi-Filament FDM Suite',
      quote: 'High-resolution resin curing and multi-color FDM printing delivering crisp detail components overnight.',
      credit: 'Additive & Prototyping Lab',
      image: '/media/gallery/additive-print-cure-lab.jpg',
      category: 'Additive Lab',
    },
  ];

  currentDataset = computed<AccordionItem[]>(() => {
    return this.studioItems;
  });

  totalBatches = computed<number[]>(() => {
    const count = Math.ceil(this.currentDataset().length / this.pageSize);
    return Array.from({ length: count }, (_, i) => i);
  });

  visibleItems = computed<AccordionItem[]>(() => {
    const list = this.currentDataset();
    const start = this.currentBatch() * this.pageSize;
    return list.slice(start, start + this.pageSize);
  });

  ngOnInit(): void {
    this.seo.setRouteExtraSchemas('/gallery', [
      {
        '@type': 'ItemList',
        '@id': `${SITE_ORIGIN}/gallery#archive`,
        name: '2NOMADS Automotive Clay & Prototype Archive',
        numberOfItems: this.currentDataset().length,
        itemListElement: this.currentDataset().map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'ImageObject',
            name: item.title,
            caption: `${item.subtitle} — ${item.quote}`,
            contentUrl: item.image.startsWith('http')
              ? item.image
              : `${SITE_ORIGIN}${item.image.startsWith('/') ? item.image : '/' + item.image}`,
            creator: { '@type': 'Organization', name: '2NOMADS' },
          },
        })),
      },
    ]);
    if (this.isBrowser) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      this.triggerCurtainReveal();
    } else {
      this.contInactive.set(false);
    }
  }

  private triggerCurtainReveal(): void {
    if (this.revealTimer) {
      clearTimeout(this.revealTimer);
    }
    this.contInactive.set(true);
    this.revealTimer = setTimeout(() => {
      this.contInactive.set(false);
    }, 180);
  }

  getDisplayIndex(idx: number): number {
    return idx + 1 + this.currentBatch() * this.pageSize;
  }

  getBatchEnd(batchIndex: number): number {
    return Math.min((batchIndex + 1) * this.pageSize, this.currentDataset().length);
  }

  getGlobalNumber(idx: number): string {
    const n = this.getDisplayIndex(idx);
    return n < 10 ? `0${n}` : `${n}`;
  }

  setBatch(index: number): void {
    this.currentBatch.set(index);
    this.activeColIndex.set(null);
    if (this.isBrowser) {
      this.triggerCurtainReveal();
    }
  }

  prevBatch(): void {
    if (this.currentBatch() > 0) {
      this.currentBatch.update((b) => b - 1);
      this.activeColIndex.set(null);
      if (this.isBrowser) {
        this.triggerCurtainReveal();
      }
    }
  }

  nextBatch(): void {
    if (this.currentBatch() < this.totalBatches().length - 1) {
      this.currentBatch.update((b) => b + 1);
      this.activeColIndex.set(null);
      if (this.isBrowser) {
        this.triggerCurtainReveal();
      }
    }
  }

  activateColumn(index: number): void {
    if (this.activeColIndex() === index) return;
    this.activeColIndex.set(index);
  }

  closeColumn(e: Event): void {
    e.stopPropagation();
    this.activeColIndex.set(null);
  }

  stepExpanded(delta: number): void {
    const curr = this.activeColIndex();
    if (curr === null) return;
    const len = this.visibleItems().length;
    this.activeColIndex.set((curr + delta + len) % len);
  }

  openFullscreen(item: AccordionItem, index: number): void {
    const overallIndex = index + this.currentBatch() * this.pageSize;
    this.activeModalItem.set(item);
    this.modalIndex.set(overallIndex);
  }

  closeFullscreen(): void {
    this.activeModalItem.set(null);
  }

  navigateModal(delta: number): void {
    const list = this.currentDataset();
    const newIdx = (this.modalIndex() + delta + list.length) % list.length;
    this.modalIndex.set(newIdx);
    this.activeModalItem.set(list[newIdx]);
  }

  toggleBrowserFullscreen(): void {
    if (!this.isBrowser) return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (this.activeModalItem()) {
      if (event.key === 'Escape') {
        this.closeFullscreen();
      } else if (event.key === 'ArrowRight') {
        this.navigateModal(1);
      } else if (event.key === 'ArrowLeft') {
        this.navigateModal(-1);
      }
      return;
    }

    if (this.activeColIndex() !== null) {
      if (event.key === 'Escape') {
        this.activeColIndex.set(null);
      } else if (event.key === 'ArrowRight') {
        this.stepExpanded(1);
      } else if (event.key === 'ArrowLeft') {
        this.stepExpanded(-1);
      }
    }
  }

  ngOnDestroy(): void {
    if (this.revealTimer) {
      clearTimeout(this.revealTimer);
    }
  }
}
