import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HeaderComponent } from '../../components/header/header.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { StudioKitComponent } from '../../components/studio-kit/studio-kit.component';

@Component({
  selector: 'app-build-studio-page',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent, FooterComponent, StudioKitComponent],
  template: `
    <app-header></app-header>

    <div class="studio-page-container">
      <div class="build-studio-crumb-bar">
        <div class="studio-wrap">
          <div class="studio-breadcrumbs" style="margin-bottom: 0;">
            <a routerLink="/">Home</a>
            <span class="studio-breadcrumb-sep">/</span>
            <a routerLink="/studio">Studio</a>
            <span class="studio-breadcrumb-sep">/</span>
            <span class="studio-breadcrumb-current">Build Your Studio</span>
          </div>
        </div>
      </div>

      <app-studio-kit />
    </div>

    <app-footer></app-footer>
  `,
  styles: [`
    .build-studio-crumb-bar {
      padding: 1.5rem 0 1.25rem;
      background: var(--atelier-ground, #0A0B0D);
    }
  `],
})
export class BuildStudioPageComponent {}
