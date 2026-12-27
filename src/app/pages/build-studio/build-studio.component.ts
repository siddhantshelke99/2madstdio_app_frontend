import { Component } from '@angular/core';
import { HeaderComponent } from '../../components/header/header.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { StudioKitComponent } from '../../components/studio-kit/studio-kit.component';

@Component({
  selector: 'app-build-studio-page',
  standalone: true,
  imports: [HeaderComponent, FooterComponent, StudioKitComponent],
  template: `
    <app-header></app-header>
    <main><app-studio-kit /></main>
    <app-footer></app-footer>
  `,
})
export class BuildStudioPageComponent {}
