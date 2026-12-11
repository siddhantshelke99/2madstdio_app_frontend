import { Component, Input, OnInit, OnDestroy, PLATFORM_ID, inject, signal } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  AdminApiService,
  WhatsAppConversationSummary,
  WhatsAppMessageRecord,
  WhatsAppTemplateRecord,
} from '../../services/admin-api.service';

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
            <h3 class="wa-panel-title" style="font-size: 14px;">WhatsApp Inbox</h3>
            <div class="wa-flex-row">
              <span class="wa-badge wa-badge-green" style="font-size: 9px;">Live 5s</span>
              <button type="button" (click)="loadConversations()" class="wa-btn-secondary">Refresh</button>
            </div>
          </div>
          <input
            type="text"
            [(ngModel)]="searchQuery"
            (ngModelChange)="loadConversations()"
            placeholder="Search name, phone, or text..."
            class="wa-input" />
          <div class="wa-flex-row">
            <input
              type="text"
              [(ngModel)]="newChatPhone"
              (keyup.enter)="openNewChat()"
              placeholder="Open phone e.g. 9359891317"
              class="wa-input wa-mono" />
            <button type="button" (click)="openNewChat()" class="wa-btn-secondary">Open</button>
          </div>
        </div>

        <div class="wa-thread-list">
          @for (c of conversations(); track c.phoneNumber) {
            <button
              type="button"
              (click)="selectConversation(c.phoneNumber)"
              class="wa-thread-item"
              [class.is-selected]="activePhone() === c.phoneNumber">
              <div class="wa-flex-between">
                <span style="font-weight: 700; font-size: 12.5px; color: #ffffff;">{{ c.contactName }}</span>
                <span class="wa-mono" style="font-size: 10px; color: rgba(255,255,255,0.45);">{{ c.lastTimestamp | date:'shortTime' }}</span>
              </div>
              <div class="wa-flex-row" style="margin-top: 4px; flex-wrap: wrap;">
                <span class="wa-mono" style="font-size: 10.5px; color: #25d366;">+{{ c.phoneNumber }}</span>
                @if (c.crmType) {
                  <span class="wa-badge" style="background: rgba(255,77,28,0.15); color: #ff6838; border-color: rgba(255,77,28,0.3); font-size: 9px; padding: 1px 6px;">{{ c.crmType }}</span>
                }
                @if (c.isAiPaused) {
                  <span class="wa-badge wa-badge-amber" style="font-size: 9px; padding: 1px 6px;">AI Paused</span>
                }
              </div>
              <div style="font-size: 11.5px; color: rgba(255,255,255,0.55); margin-top: 5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                @if (c.lastIsAi) { <span style="color: #38bdf8; font-weight: 700;">[AI] </span> }
                {{ c.lastMessage }}
              </div>
            </button>
          } @empty {
            <div style="padding: 32px 18px; text-align: center; font-size: 12px; color: rgba(255,255,255,0.45); font-style: italic;">
              No WhatsApp messages yet. Inbound webhooks, campaign dispatches, and test messages appear here.
            </div>
          }
        </div>
      </div>

      <!-- RIGHT: ACTIVE CHAT THREAD -->
      <div class="wa-inbox-pane">
        @if (activeThread(); as thread) {
          <div class="wa-inbox-top wa-flex-between" style="flex-wrap: wrap;">
            <div>
              <div class="wa-flex-row">
                <h3 class="wa-panel-title" style="font-size: 14.5px;">{{ thread.contactName }}</h3>
                @if (thread.crmType) {
                  <span class="wa-badge" style="background: rgba(255,77,28,0.15); color: #ff6838; border-color: rgba(255,77,28,0.3);">
                    {{ thread.crmDetail || thread.crmType }}
                  </span>
                }
              </div>
              <div class="wa-mono" style="font-size: 11px; color: rgba(255,255,255,0.5); margin-top: 2px;">+{{ thread.phoneNumber }}</div>
            </div>

            <div class="wa-flex-row">
              <button
                type="button"
                (click)="toggleAiPause(thread.phoneNumber, !thread.isAiPaused)"
                class="wa-btn-secondary"
                [style.border-color]="thread.isAiPaused ? 'rgba(245,158,11,0.5)' : 'rgba(37,211,102,0.5)'"
                [style.color]="thread.isAiPaused ? '#fcd34d' : '#6ee7b7'">
                {{ thread.isAiPaused ? 'AI Paused (Human Mode) — Resume' : 'AI Auto-Reply Active — Pause' }}
              </button>
              <button type="button" (click)="selectConversation(thread.phoneNumber)" class="wa-btn-secondary">↻</button>
            </div>
          </div>

          <div class="wa-chat-scroll">
            @for (m of thread.messages; track m.id) {
              <div
                style="display: flex; flex-direction: column;"
                [style.align-items]="m.direction === 'outbound' ? 'flex-end' : 'flex-start'">
                <div [class.wa-bubble-out]="m.direction === 'outbound'" [class.wa-bubble-in]="m.direction === 'inbound'">
                  @if (m.isAiGenerated) {
                    <div class="wa-mono" style="font-size: 9.5px; color: #7dd3fc; text-transform: uppercase; margin-bottom: 4px;">✦ AI Chatbot Reply</div>
                  } @else if (m.messageType === 'template' && m.templateName) {
                    <div class="wa-mono" style="font-size: 9.5px; color: #a7f3d0; text-transform: uppercase; margin-bottom: 4px;">Template: {{ m.templateName }}</div>
                  }
                  {{ m.body }}
                </div>
                <div class="wa-mono" style="font-size: 10px; color: rgba(255,255,255,0.4); margin-top: 4px;">
                  <span>{{ m.timestamp | date:'short' }}</span>
                  @if (m.direction === 'outbound') {
                    <span [style.color]="m.status === 'read' ? '#38bdf8' : (m.status === 'failed' ? '#f87171' : 'inherit')"> · {{ m.status }}</span>
                  }
                </div>
                @if (m.errorMessage) {
                  <div style="font-size: 10.5px; color: #f87171; margin-top: 2px;">{{ m.errorMessage }}</div>
                }
              </div>
            } @empty {
              <div style="margin: auto; text-align: center; font-size: 12px; color: rgba(255,255,255,0.45);">
                No messages in this thread yet. Send an approved Meta template below to start the conversation.
              </div>
            }
          </div>

          <div class="wa-composer wa-stack-sm">
            @if (sendError()) {
              <div class="wa-alert wa-alert-error" style="margin: 0;">{{ sendError() }}</div>
            }

            <div class="wa-flex-row">
              <button
                type="button"
                (click)="replyMode = 'text'"
                class="wa-chip-btn"
                [style.background]="replyMode === 'text' ? '#25d366' : ''"
                [style.color]="replyMode === 'text' ? '#05130a' : ''">
                Text Reply (24h Window)
              </button>
              <button
                type="button"
                (click)="replyMode = 'template'"
                class="wa-chip-btn"
                [style.background]="replyMode === 'template' ? '#25d366' : ''"
                [style.color]="replyMode === 'template' ? '#05130a' : ''">
                Template Reply
              </button>
            </div>

            @if (replyMode === 'text') {
              <div class="wa-flex-row">
                <input
                  type="text"
                  [(ngModel)]="replyText"
                  (keyup.enter)="sendReply()"
                  placeholder="Type a WhatsApp reply..."
                  class="wa-input" />
                <button
                  type="button"
                  [disabled]="isSending() || !replyText.trim()"
                  (click)="sendReply()"
                  class="wa-btn-primary">
                  {{ isSending() ? '...' : 'Send' }}
                </button>
              </div>
            } @else {
              <div class="wa-stack-sm">
                <div class="wa-flex-row">
                  <select
                    [(ngModel)]="replyTemplateName"
                    (ngModelChange)="onReplyTemplateChange()"
                    class="wa-select">
                    <option value="">-- Select Meta template --</option>
                    @for (t of templates; track t.id) {
                      <option [value]="t.name">{{ t.name }} ({{ t.status }})</option>
                    }
                  </select>
                  <button
                    type="button"
                    [disabled]="isSending() || !replyTemplateName"
                    (click)="sendReply()"
                    class="wa-btn-primary">
                    Send Template
                  </button>
                </div>
                @if (replyTemplateParams.length > 0) {
                  <div class="wa-flex-row" style="flex-wrap: wrap;">
                    @for (p of replyTemplateParams; track $index) {
                      <input
                        type="text"
                        [(ngModel)]="replyTemplateParams[$index]"
                        [placeholder]="'Var {{' + ($index + 1) + '}}'"
                        class="wa-input"
                        style="flex: 1; min-width: 120px;" />
                    }
                  </div>
                }
              </div>
            }
          </div>
        } @else {
          <div style="margin: auto; text-align: center; padding: 36px; color: rgba(255,255,255,0.45);">
            <div style="font-size: 14px; font-weight: 700; color: rgba(255,255,255,0.75); margin-bottom: 6px;">Select a conversation</div>
            <p style="font-size: 12px; max-width: 340px; margin: 0 auto;">
              Choose any contact on the left (or enter a phone number above) to inspect messages, pause AI auto-reply, or send a message.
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

  searchQuery = '';
  newChatPhone = '';
  replyMode: 'text' | 'template' = 'text';
  replyText = '';
  replyTemplateName = '';
  replyTemplateLanguage = 'en';
  replyTemplateParams: string[] = [];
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
        if (res.data) this.activeThread.set(res.data);
      },
    });
  }

  onReplyTemplateChange(): void {
    const tpl = this.templates.find((t) => t.name === this.replyTemplateName);
    if (!tpl) {
      this.replyTemplateParams = [];
      return;
    }
    this.replyTemplateLanguage = tpl.language || 'en';
    const bodyText = tpl.components?.find((c) => c.type === 'BODY')?.text || '';
    const matches = bodyText.match(/\{\{\d+\}\}/g) || [];
    const maxIdx = matches.reduce((max, token) => {
      const num = parseInt(token.replace(/\D/g, ''), 10);
      return Number.isFinite(num) ? Math.max(max, num) : max;
    }, 0);
    const contact = this.activeThread()?.contactName || 'Designer';
    this.replyTemplateParams = Array.from({ length: maxIdx }, (_, i) =>
      i === 0 ? contact : '2NOMADS Program'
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
    this.isSending.set(true);

    this.adminApi
      .sendWhatsAppReply(thread.phoneNumber, {
        mode: this.replyMode,
        message: this.replyMode === 'text' ? this.replyText : undefined,
        templateName: this.replyMode === 'template' ? this.replyTemplateName : undefined,
        languageCode: this.replyTemplateLanguage,
        templateParams: this.replyMode === 'template' ? this.replyTemplateParams : undefined,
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
