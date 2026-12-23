import { Component, Input, OnInit, OnDestroy, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  AdminApiService,
  WhatsAppConversationSummary,
  WhatsAppMessageRecord,
  WhatsAppTemplateRecord,
} from '../../services/admin-api.service';
import {
  TemplateVariableSpec,
  formatTemplateOptionLabel,
  formatTemplateStatusLabel,
  formatTemplateTitle,
  formatWhatsAppErrorMessage,
  getContactInitials,
  getDefaultTemplateHeaderImage,
  getTemplateBodyVariableSpecs,
  hasTemplateImageHeader,
  sortTemplatesForReply,
} from './whatsapp-format.utils';

@Component({
  selector: 'app-whatsapp-inbox-tab',
  standalone: true,
  imports: [CommonModule, FormsModule],
  styleUrls: ['./whatsapp-studio.css'],
  template: `
    <div class="wa-inbox-shell">
      <!-- LEFT: CONVERSATION LIST -->
      <div class="wa-inbox-pane">
        <div class="wa-inbox-top wa-stack-sm">
          <div class="wa-flex-between">
            <div class="wa-flex-row">
              <h3 class="wa-panel-title" style="font-size: 14.5px;">Conversations</h3>
              <span class="wa-badge wa-badge-green" style="font-size: 9.5px; padding: 2px 7px;">
                <span class="wa-dot" style="width: 6px; height: 6px;"></span>
                Live
              </span>
            </div>
            <button type="button" (click)="loadConversations()" class="wa-btn-secondary" title="Sync chats">
              <svg width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
              </svg>
            </button>
          </div>

          <input
            type="text"
            [(ngModel)]="searchQuery"
            (ngModelChange)="loadConversations()"
            placeholder="Search by name, phone, or message..."
            class="wa-input" />

          <div class="wa-flex-row">
            <input
              type="text"
              [(ngModel)]="newChatPhone"
              (keyup.enter)="openNewChat()"
              placeholder="New chat (+91 number)"
              class="wa-input wa-mono" />
            <button type="button" (click)="openNewChat()" class="wa-btn-secondary">+ Chat</button>
          </div>
        </div>

        <div class="wa-thread-list">
          @for (c of conversations(); track c.phoneNumber) {
            <button
              type="button"
              (click)="selectConversation(c.phoneNumber)"
              class="wa-thread-item"
              [class.is-selected]="activePhone() === c.phoneNumber">
              <div class="wa-avatar is-contact">{{ getInitials(c.contactName) }}</div>
              <div style="flex: 1; min-width: 0;">
                <div class="wa-flex-between" style="gap: 6px;">
                  <span style="font-weight: 700; font-size: 13px; color: var(--adm-text-strong); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                    {{ c.contactName }}
                  </span>
                  <span style="font-size: 10.5px; color: var(--adm-text-subtle); flex-shrink: 0;">
                    {{ c.lastTimestamp | date:'shortTime' }}
                  </span>
                </div>

                <div class="wa-flex-row" style="margin-top: 3px; flex-wrap: wrap; gap: 5px;">
                  <span class="wa-mono" style="font-size: 11px; color: var(--adm-text-muted);">+{{ c.phoneNumber }}</span>
                  @if (c.crmType) {
                    <span class="wa-badge" style="background: var(--adm-orange-bg); color: var(--adm-orange-text); border-color: var(--adm-orange-border); font-size: 9.5px; padding: 1px 6px;">
                      {{ c.crmType === 'student' ? 'Student' : 'Inquiry' }}
                    </span>
                  }
                  @if (c.isAiPaused) {
                    <span class="wa-badge wa-badge-amber" style="font-size: 9.5px; padding: 1px 6px;">Manual</span>
                  }
                </div>

                <div style="font-size: 11.5px; color: var(--adm-text-muted); margin-top: 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                  @if (c.lastIsAi) {
                    <span style="color: var(--adm-blue-text); font-weight: 700;">AI · </span>
                  }
                  {{ c.lastMessage }}
                </div>
              </div>
            </button>
          } @empty {
            <div style="padding: 36px 20px; text-align: center; font-size: 12.5px; color: var(--adm-text-muted);">
              No customer conversations yet. Enter a phone number above to start a new chat.
            </div>
          }
        </div>
      </div>

      <!-- RIGHT: ACTIVE CHAT THREAD -->
      <div class="wa-inbox-pane">
        @if (activeThread(); as thread) {
          <div class="wa-inbox-top wa-flex-between" style="flex-wrap: wrap;">
            <div class="wa-flex-row" style="gap: 11px;">
              <div class="wa-avatar is-contact">{{ getInitials(thread.contactName) }}</div>
              <div>
                <div class="wa-flex-row" style="flex-wrap: wrap;">
                  <h3 class="wa-panel-title" style="font-size: 14.5px;">{{ thread.contactName }}</h3>
                  @if (thread.crmType) {
                    <span class="wa-badge" style="background: var(--adm-orange-bg); color: var(--adm-orange-text); border-color: var(--adm-orange-border);">
                      {{ thread.crmDetail || (thread.crmType === 'student' ? 'Student' : 'Studio Inquiry') }}
                    </span>
                  }
                </div>
                <div class="wa-mono" style="font-size: 11px; color: var(--adm-text-muted); margin-top: 2px;">
                  +{{ thread.phoneNumber }}
                </div>
              </div>
            </div>

            <div class="wa-flex-row">
              <button
                type="button"
                (click)="toggleAiPause(thread.phoneNumber, !thread.isAiPaused)"
                class="wa-btn-secondary"
                [style.border-color]="thread.isAiPaused ? 'var(--adm-amber-border)' : 'var(--adm-green-border)'"
                [style.color]="thread.isAiPaused ? 'var(--adm-amber-text)' : 'var(--adm-green-text)'">
                {{ thread.isAiPaused ? 'Auto-Reply Paused · Resume' : 'Auto-Reply Active · Pause' }}
              </button>
            </div>
          </div>

          <div class="wa-chat-scroll">
            @for (m of thread.messages; track m.id) {
              <div
                style="display: flex; flex-direction: column;"
                [style.align-items]="m.direction === 'outbound' ? 'flex-end' : 'flex-start'">
                <div [class.wa-bubble-out]="m.direction === 'outbound'" [class.wa-bubble-in]="m.direction === 'inbound'">
                  @if (m.isAiGenerated) {
                    <div style="font-size: 10px; font-weight: 700; color: #7dd3fc; margin-bottom: 4px;">✦ Auto-Reply</div>
                  } @else if (m.messageType === 'template' && m.templateName) {
                    <div style="font-size: 10px; font-weight: 700; color: #a7f3d0; margin-bottom: 4px;">
                      Template · {{ formatTemplateTitle(m.templateName) }}
                    </div>
                  }
                  {{ m.body }}
                  <div style="display: flex; align-items: center; justify-content: flex-end; gap: 5px; font-size: 10px; color: rgba(255,255,255,0.55); margin-top: 5px;">
                    <span>{{ m.timestamp | date:'shortTime' }}</span>
                    @if (m.direction === 'outbound') {
                      @if (m.status === 'failed') {
                        <span style="color: #fca5a5; font-weight: 700;">! Not delivered</span>
                      } @else if (m.status === 'read') {
                        <span style="color: #38bdf8; font-weight: 800;">✓✓</span>
                      } @else if (m.status === 'delivered') {
                        <span>✓✓</span>
                      } @else {
                        <span>✓</span>
                      }
                    }
                  </div>
                </div>
                @if (m.errorMessage) {
                  <div style="font-size: 11px; color: #fca5a5; margin-top: 4px; max-width: 85%;">
                    {{ formatFriendlyError(m.errorMessage) }}
                  </div>
                }
              </div>
            } @empty {
              <div style="margin: auto; text-align: center; font-size: 12.5px; color: rgba(255,255,255,0.45); max-width: 320px;">
                No messages with this contact yet. Send an approved template below to start the conversation.
              </div>
            }
          </div>

          <div class="wa-composer wa-stack-sm">
            @if (sendError()) {
              <div class="wa-alert wa-alert-error" style="margin: 0;">{{ formatFriendlyError(sendError()) }}</div>
            }

            @if (!hasRecentInbound() && replyMode === 'text') {
              <div class="wa-alert wa-alert-warn wa-flex-between" style="margin: 0; padding: 8px 12px;">
                <span style="font-size: 11.5px;">
                  Contact hasn't replied in the last 24 hours. Use a <strong>Template</strong> to start or reopen this chat.
                </span>
                <button
                  type="button"
                  (click)="replyMode = 'template'"
                  class="wa-chip-btn is-active"
                  style="flex-shrink: 0;">
                  Use Template
                </button>
              </div>
            }

            <div class="wa-flex-row">
              <button
                type="button"
                (click)="replyMode = 'text'"
                class="wa-chip-btn"
                [class.is-active]="replyMode === 'text'">
                Direct Message
              </button>
              <button
                type="button"
                (click)="replyMode = 'template'"
                class="wa-chip-btn"
                [class.is-active]="replyMode === 'template'">
                Approved Template
              </button>
            </div>

            @if (replyMode === 'text') {
              <div class="wa-flex-row">
                <input
                  type="text"
                  [(ngModel)]="replyText"
                  (keyup.enter)="sendReply()"
                  placeholder="Type a message..."
                  class="wa-input" />
                <button
                  type="button"
                  [disabled]="isSending() || !replyText.trim()"
                  (click)="sendReply()"
                  class="wa-btn-primary">
                  {{ isSending() ? 'Sending...' : 'Send' }}
                </button>
              </div>
            } @else {
              <div class="wa-stack-sm">
                <div class="wa-flex-row">
                  <select
                    [(ngModel)]="replyTemplateName"
                    (ngModelChange)="onReplyTemplateChange()"
                    class="wa-select">
                    <option value="">-- Select a template --</option>
                    @for (t of orderedTemplates; track t.id) {
                      <option [value]="t.name">
                        {{ formatOptionLabel(t) }}
                      </option>
                    }
                  </select>
                  <button
                    type="button"
                    [disabled]="isSending() || !replyTemplateName"
                    (click)="sendReply()"
                    class="wa-btn-primary">
                    {{ isSending() ? 'Sending...' : 'Send Template' }}
                  </button>
                </div>
                @if (selectedReplyTemplate(); as selectedTpl) {
                  @if (selectedTpl.status !== 'APPROVED') {
                    <div class="wa-alert wa-alert-warn" style="margin: 0; padding: 8px 12px; font-size: 11.5px;">
                      <strong>{{ formatTemplateTitle(selectedTpl.name) }}</strong> is currently
                      <strong>{{ formatStatusLabel(selectedTpl.status) }}</strong>. Meta only delivers Approved templates.
                    </div>
                  } @else if (selectedTpl.category === 'MARKETING') {
                    <div class="wa-alert wa-alert-warn" style="margin: 0; padding: 8px 12px; font-size: 11.5px;">
                      <strong>Marketing template:</strong> Meta limits how many Marketing templates each user can receive (#131049: ecosystem engagement). Prefer an Approved <strong>Utility</strong> template for 1-to-1 replies.
                    </div>
                  }
                }
                @if (replyHeaderImageUrl || selectedReplyTemplateHasImageHeader()) {
                  <div class="wa-flex-row" style="gap: 10px;">
                    @if (replyHeaderImageUrl) {
                      <img
                        [src]="replyHeaderImageUrl"
                        alt="Header banner"
                        style="width: 56px; height: 32px; object-fit: cover; border-radius: 5px; border: 1px solid var(--adm-border-strong); flex-shrink: 0;" />
                    }
                    <input
                      type="text"
                      [(ngModel)]="replyHeaderImageUrl"
                      placeholder="Header image URL or /images/whatsapp/..."
                      class="wa-input wa-mono"
                      style="flex: 1;" />
                  </div>
                }
                @if (replyTemplateParams.length > 0) {
                  <div class="wa-flex-row" style="flex-wrap: wrap;">
                    @for (p of replyTemplateParams; track $index) {
                      <input
                        type="text"
                        [(ngModel)]="replyTemplateParams[$index]"
                        [placeholder]="replyTemplateParamSpecs[$index]?.label || ('Field ' + ($index + 1))"
                        class="wa-input"
                        style="flex: 1; min-width: 120px;" />
                    }
                  </div>
                }
              </div>
            }
          </div>
        } @else {
          <div style="margin: auto; text-align: center; padding: 36px; color: var(--adm-text-muted);">
            <div style="font-size: 15px; font-weight: 700; color: var(--adm-text-strong); margin-bottom: 6px;">
              Select a conversation
            </div>
            <p style="font-size: 12.5px; max-width: 340px; margin: 0 auto; line-height: 1.55;">
              Choose any customer chat on the left or enter a mobile number to start messaging.
            </p>
          </div>
        }
      </div>
    </div>
  `,
})
export class WhatsAppInboxTabComponent implements OnInit, OnDestroy {
  private adminApi = inject(AdminApiService);
  private platformId = inject(PLATFORM_ID);
  private pollTimer?: ReturnType<typeof setInterval>;

  @Input() templates: WhatsAppTemplateRecord[] = [];

  conversations = signal<WhatsAppConversationSummary[]>([]);
  activePhone = signal<string | null>(null);
  activeThread = signal<{
    phoneNumber: string;
    contactName: string;
    crmType: 'student' | 'inquiry' | null;
    crmDetail: string | null;
    isAiPaused: boolean;
    messages: WhatsAppMessageRecord[];
  } | null>(null);

  hasRecentInbound = computed(() => {
    const msgs = this.activeThread()?.messages || [];
    const cutoff = Date.now() - 24 * 60 * 60 * 1000;
    return msgs.some(
      (m) => m.direction === 'inbound' && new Date(m.timestamp).getTime() >= cutoff
    );
  });

  searchQuery = '';
  newChatPhone = '';
  replyMode: 'text' | 'template' = 'text';
  replyText = '';
  replyTemplateName = '';
  replyTemplateLanguage = 'en';
  replyTemplateParams: string[] = [];
  replyTemplateParamSpecs: TemplateVariableSpec[] = [];
  replyHeaderImageUrl = '';
  isSending = signal(false);
  sendError = signal('');

  ngOnInit(): void {
    this.loadConversations();
    if (isPlatformBrowser(this.platformId)) {
      this.pollTimer = setInterval(() => {
        this.loadConversations();
        const phone = this.activePhone();
        if (phone) {
          this.adminApi.getWhatsAppThread(phone).subscribe({
            next: (res) => {
              if (res.data) this.activeThread.set(res.data);
            },
          });
        }
      }, 5000);
    }
  }

  ngOnDestroy(): void {
    if (this.pollTimer) clearInterval(this.pollTimer);
  }

  readonly getInitials = getContactInitials;
  readonly formatTemplateTitle = formatTemplateTitle;
  readonly formatStatusLabel = formatTemplateStatusLabel;
  readonly formatOptionLabel = formatTemplateOptionLabel;

  get orderedTemplates(): WhatsAppTemplateRecord[] {
    return sortTemplatesForReply(this.templates);
  }

  selectedReplyTemplate(): WhatsAppTemplateRecord | null {
    return this.templates.find((t) => t.name === this.replyTemplateName) || null;
  }

  selectedReplyTemplateHasImageHeader(): boolean {
    return hasTemplateImageHeader(this.selectedReplyTemplate());
  }

  formatFriendlyError(msg: string): string {
    return formatWhatsAppErrorMessage(msg);
  }

  loadConversations(): void {
    this.adminApi.getWhatsAppConversations(this.searchQuery || undefined).subscribe({
      next: (res) => {
        const list = res.data || [];
        this.conversations.set(list);
        if (!this.activePhone() && list.length > 0) {
          this.selectConversation(list[0].phoneNumber);
        }
      },
    });
  }

  openNewChat(): void {
    const cleaned = this.newChatPhone.replace(/\D/g, '');
    if (cleaned.length < 10) return;
    this.selectConversation(cleaned);
    this.newChatPhone = '';
  }

  selectConversation(phone: string): void {
    this.activePhone.set(phone);
    this.sendError.set('');
    this.adminApi.getWhatsAppThread(phone).subscribe({
      next: (res) => {
        if (res.data) {
          this.activeThread.set(res.data);
          this.replyMode = this.hasRecentInbound() ? 'text' : 'template';
          if (this.replyTemplateName) {
            this.onReplyTemplateChange();
          }
        }
      },
    });
  }

  onReplyTemplateChange(): void {
    const tpl = this.selectedReplyTemplate();
    if (!tpl) {
      this.replyTemplateParams = [];
      this.replyTemplateParamSpecs = [];
      this.replyHeaderImageUrl = '';
      return;
    }
    this.replyTemplateLanguage = tpl.language || 'en';
    this.replyHeaderImageUrl = hasTemplateImageHeader(tpl)
      ? getDefaultTemplateHeaderImage(tpl)
      : '';
    const specs = getTemplateBodyVariableSpecs(tpl);
    this.replyTemplateParamSpecs = specs;
    const rawContact = this.activeThread()?.contactName?.trim() || '';
    const contactName = rawContact && !rawContact.startsWith('+') ? rawContact : '';
    this.replyTemplateParams = specs.map((spec, i) =>
      i === 0 ? contactName || spec.example || 'Designer' : spec.example || '2NOMADS Program'
    );
  }

  toggleAiPause(phone: string, paused: boolean): void {
    this.adminApi.toggleWhatsAppAiPause(phone, paused).subscribe({
      next: () => {
        this.selectConversation(phone);
        this.loadConversations();
      },
    });
  }

  sendReply(): void {
    const thread = this.activeThread();
    if (!thread) return;
    this.sendError.set('');

    const tpl = this.replyMode === 'template' ? this.selectedReplyTemplate() : null;
    if (this.replyMode === 'template') {
      if (!this.replyTemplateName) {
        this.sendError.set('Please select a template.');
        return;
      }
      if (tpl && tpl.status !== 'APPROVED') {
        this.sendError.set(
          `"${this.formatTemplateTitle(tpl.name)}" is ${this.formatStatusLabel(tpl.status)}. Only Approved templates can be sent.`
        );
        return;
      }
      if (tpl && hasTemplateImageHeader(tpl) && !this.replyHeaderImageUrl.trim()) {
        this.sendError.set('Please provide a valid HTTPS Header Image URL for this template.');
        return;
      }
      if (this.replyTemplateParams.some((p) => !p.trim())) {
        this.sendError.set('Please fill in all dynamic template fields before sending.');
        return;
      }
    }

    const resolvedLanguage = tpl?.language || this.replyTemplateLanguage || 'en';
    this.isSending.set(true);

    this.adminApi
      .sendWhatsAppReply(thread.phoneNumber, {
        mode: this.replyMode,
        message: this.replyMode === 'text' ? this.replyText : undefined,
        templateName: this.replyMode === 'template' ? this.replyTemplateName : undefined,
        languageCode: resolvedLanguage,
        templateParams:
          this.replyMode === 'template' ? this.replyTemplateParams.map((p) => p.trim()) : undefined,
        headerImageUrl:
          this.replyMode === 'template' && this.replyHeaderImageUrl.trim()
            ? this.replyHeaderImageUrl.trim()
            : undefined,
        contactName: thread.contactName,
      })
      .subscribe({
        next: (res) => {
          this.isSending.set(false);
          if (!res.success && res.message) {
            this.sendError.set(res.message);
          }
          this.replyText = '';
          this.selectConversation(thread.phoneNumber);
          this.loadConversations();
        },
        error: (err) => {
          this.isSending.set(false);
          this.sendError.set(err?.error?.message || 'Failed to send reply.');
        },
      });
  }
}
