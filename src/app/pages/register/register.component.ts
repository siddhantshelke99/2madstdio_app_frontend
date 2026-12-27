import { Component } from '@angular/core';
import { HeaderComponent } from '../../components/header/header.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { RegistrationComponent } from '../../components/registration/registration.component';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [HeaderComponent, FooterComponent, RegistrationComponent],
  template: `
    <app-header></app-header>
    <main><app-registration></app-registration></main>
    <app-footer></app-footer>
  `,
  styles: [`
    :host { display: block; background: var(--atelier-ground); }
    main { padding-top: 72px; }
  `],
})
export class RegisterPageComponent {}
