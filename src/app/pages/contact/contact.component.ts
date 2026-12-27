import { Component } from '@angular/core';
import { HeaderComponent } from '../../components/header/header.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { InquiryComponent } from '../../components/inquiry/inquiry.component';

@Component({
  selector: 'app-contact-page',
  standalone: true,
  imports: [HeaderComponent, FooterComponent, InquiryComponent],
  templateUrl: './contact.component.html',
  styleUrls: ['../page.css', './contact.component.css'],
})
export class ContactPageComponent {}
