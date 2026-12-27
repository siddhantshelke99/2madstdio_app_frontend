import { Component, EventEmitter, OnInit, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminApiService, UnifiedWhatsAppContact } from '../../services/admin-api.service';
import { getContactInitials } from './whatsapp-format.utils';

@Component({
  selector: 'app-whatsapp-contacts-tab',
  standalone: true,
  imports: [CommonModule, FormsModule],
  styleUrls: ['./whatsapp-studio.css'],
  template: `
    <div class="wa-panel wa-stack-md">
      <div class="wa-panel-header">
        <div>
          <h2 class="wa-panel-title">WhatsApp Contacts Directory</h2>
          <p class="wa-panel-sub">
            Unified list of Students, Inquiries, and Chat contacts with tags and broadcast opt-out controls.
          </p>
        </div>
        <button type="button" (click)="loadContacts()" class="wa-btn-secondary">
          {{ isLoading() ? 'Syncing...' : 'Refresh' }}
        </button>
      </div>

      <div class="wa-flex-row" style="flex-wrap: wrap; gap: 8px;">
        <input
          type="text"
          [(ngModel)]="searchQuery"
          (ngModelChange)="loadContacts()"
          placeholder="Search name, phone, tag, or notes..."
          class="wa-input"
          style="flex: 1; min-width: 220px;" />

        @for (f of filters; track f.id) {
          <button
            type="button"
            (click)="activeFilter = f.id; loadContacts()"
            class="wa-chip-btn"
            [class.is-active]="activeFilter === f.id">
            {{ f.label }}
          </button>
        }
      </div>

      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse; font-size: 12.5px;">
          <thead>
            <tr style="text-align: left; border-bottom: 1px solid var(--adm-border); color: var(--adm-text-muted); font-size: 11px; text-transform: uppercase;">
              <th style="padding: 10px 8px;">Contact</th>
              <th style="padding: 10px 8px;">Sources</th>
              <th style="padding: 10px 8px;">Tags</th>
              <th style="padding: 10px 8px;">Messages</th>
              <th style="padding: 10px 8px;">Broadcast</th>
              <th style="padding: 10px 8px; text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (c of contacts(); track c.phoneNumber) {
              <tr style="border-bottom: 1px solid var(--adm-border);">
                <td style="padding: 10px 8px;">
                  <div class="wa-flex-row" style="gap: 10px;">
                    <div class="wa-avatar is-contact">{{ getInitials(c.name) }}</div>
                    <div>
                      <div style="font-weight: 700; color: var(--adm-text-strong);">{{ c.name }}</div>
                      <div class="wa-mono" style="font-size: 11px; color: var(--adm-text-muted);">+{{ c.phoneNumber }}</div>
                    </div>
                  </div>
                </td>
                <td style="padding: 10px 8px;">
                  <div class="wa-flex-row" style="flex-wrap: wrap; gap: 4px;">
                    @for (src of c.sources; track src) {
                      <span class="wa-badge" style="font-size: 10px; padding: 2px 7px;">{{ src }}</span>
                    }
                  </div>
                </td>
                <td style="padding: 10px 8px;">
                  @if (editingPhone() === c.phoneNumber) {
                    <div class="wa-flex-row" style="gap: 5px;">
                      <input
                        type="text"
                        [(ngModel)]="editTagsInput"
                        placeholder="vip, season-01"
                        class="wa-input"
                        style="width: 150px; padding: 4px 8px; font-size: 11.5px;" />
                      <button type="button" (click)="saveTags(c)" class="wa-btn-primary" style="padding: 4px 9px; font-size: 11px;">Save</button>
                      <button type="button" (click)="editingPhone.set(null)" class="wa-btn-secondary" style="padding: 4px 8px; font-size: 11px;">Cancel</button>
                    </div>
                  } @else {
                    <div class="wa-flex-row" style="flex-wrap: wrap; gap: 4px;">
                      @for (tag of c.tags; track tag) {
                        <span class="wa-badge wa-badge-green" style="font-size: 10px; padding: 2px 7px;">{{ tag }}</span>
                      }
                      <button
                        type="button"
                        (click)="startEditTags(c)"
                        class="wa-btn-secondary"
                        style="padding: 2px 7px; font-size: 10.5px;">
                        {{ c.tags.length ? 'Edit' : '+ Tag' }}
                      </button>
                    </div>
                  }
                </td>
                <td style="padding: 10px 8px;" class="wa-mono">
                  {{ c.totalMessages }}
                </td>
                <td style="padding: 10px 8px;">
                  <button
                    type="button"
                    (click)="toggleOptOut(c)"
                    class="wa-chip-btn"
                    [style.border-color]="c.optedOut ? 'var(--adm-red-border)' : 'var(--adm-green-border)'"
                    [style.color]="c.optedOut ? 'var(--adm-red-text)' : 'var(--adm-green-text)'">
                    {{ c.optedOut ? 'Opted Out' : 'Subscribed' }}
                  </button>
                </td>
                <td style="padding: 10px 8px; text-align: right;">
                  <button
                    type="button"
                    (click)="openInInbox.emit(c.phoneNumber)"
                    class="wa-btn-secondary"
                    style="font-size: 11.5px;">
                    Open Chat
                  </button>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="6" style="padding: 32px; text-align: center; color: var(--adm-text-muted);">
                  No contacts matched your filter.
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class WhatsAppContactsTabComponent implements OnInit {
  private adminApi = inject(AdminApiService);
  @Output() openInInbox = new EventEmitter<string>();

  contacts = signal<UnifiedWhatsAppContact[]>([]);
  isLoading = signal(false);
  searchQuery = '';
  activeFilter = 'all';
  editingPhone = signal<string | null>(null);
  editTagsInput = '';

  readonly filters = [
    { id: 'all', label: 'All' },
    { id: 'student', label: 'Students' },
    { id: 'inquiry', label: 'Inquiries' },
    { id: 'chat', label: 'Chats' },
    { id: 'opted_out', label: 'Opted Out' },
  ];

  ngOnInit(): void {
    this.loadContacts();
  }

  getInitials(name: string): string {
    return getContactInitials(name);
  }

  loadContacts(): void {
    this.isLoading.set(true);
    this.adminApi
      .listWhatsAppContacts({ search: this.searchQuery, filter: this.activeFilter })
      .subscribe({
        next: (res) => {
          this.isLoading.set(false);
          if (res.success && res.data) {
            this.contacts.set(res.data);
          }
        },
        error: () => this.isLoading.set(false),
      });
  }

  startEditTags(c: UnifiedWhatsAppContact): void {
    this.editingPhone.set(c.phoneNumber);
    this.editTagsInput = c.tags.join(', ');
  }

  saveTags(c: UnifiedWhatsAppContact): void {
    const tags = this.editTagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    this.adminApi.upsertWhatsAppContact(c.phoneNumber, { tags }).subscribe({
      next: () => {
        this.editingPhone.set(null);
        this.loadContacts();
      },
    });
  }

  toggleOptOut(c: UnifiedWhatsAppContact): void {
    this.adminApi.upsertWhatsAppContact(c.phoneNumber, { optedOut: !c.optedOut }).subscribe({
      next: () => this.loadContacts(),
    });
  }
}
