import { Component, Input, OnInit, OnDestroy, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  AdminApiService,
  WhatsAppConversationSummary,
  WhatsAppFormRecord,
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
                  @if ((m.messageType === 'image' || m.metadata?.['mediaType'] === 'image') && m.metadata?.['mediaUrl']) {
                    <a [href]="m.metadata['mediaUrl']" target="_blank" rel="noopener" style="display: block; margin-bottom: 6px;">
                      <img
                        [src]="m.metadata['mediaUrl']"
                        [alt]="m.metadata['fileName'] || 'Image'"
                        style="max-width: 240px; max-height: 180px; border-radius: 8px; object-fit: cover; display: block;" />
                    </a>
                  } @else if (m.metadata?.['mediaUrl']) {
                    <a
                      [href]="m.metadata['mediaUrl']"
                      target="_blank"
                      rel="noopener"
                      style="display: inline-flex; align-items: center; gap: 6px; padding: 6px 10px; border-radius: 8px; background: rgba(255,255,255,0.12); color: #fff; font-size: 12px; font-weight: 600; text-decoration: none; margin-bottom: 6px;">
                      <span>📎</span>
                      <span>{{ m.metadata['fileName'] || 'Download attachment' }}</span>
                    </a>
                  }
                  {{ m.body }}
                  @if (m.metadata?.['interactiveType'] === 'buttons' && m.metadata?.['buttons']?.length) {
                    <div style="display: flex; flex-wrap: wrap; gap: 5px; margin-top: 7px;">
                      @for (b of m.metadata['buttons']; track $index) {
                        <span style="font-size: 11px; font-weight: 600; padding: 3px 9px; border-radius: 999px; background: rgba(56,189,248,0.18); border: 1px solid rgba(56,189,248,0.45); color: #bae6fd;">
                          {{ b.title }}
                        </span>
                      }
                    </div>
                  }
                  @if (m.metadata?.['interactiveType'] === 'list' && m.metadata?.['rows']?.length) {
                    <div style="margin-top: 7px; padding-top: 6px; border-top: 1px solid rgba(255,255,255,0.14); font-size: 11px; color: rgba(255,255,255,0.8);">
                      <div style="font-weight: 700; margin-bottom: 3px;">☰ {{ m.metadata['buttonText'] || 'Menu' }}</div>
                      @for (r of m.metadata['rows']; track $index) {
                        <div>• {{ r.title }}</div>
                      }
                    </div>
                  }
                  @if (m.metadata?.['interactiveType'] === 'link_button' && m.metadata?.['url']) {
                    <div style="margin-top: 7px;">
                      <a
                        [href]="m.metadata['url']"
                        target="_blank"
                        rel="noopener"
                        style="display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; font-weight: 700; padding: 4px 10px; border-radius: 6px; background: rgba(16,185,129,0.2); border: 1px solid rgba(16,185,129,0.45); color: #a7f3d0; text-decoration: none;">
                        🔗 {{ m.metadata['displayText'] || 'Open Link' }}
                      </a>
                    </div>
                  }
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

            @if (!hasRecentInbound() && replyMode !== 'template') {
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

            <div class="wa-flex-row" style="flex-wrap: wrap; gap: 6px;">
              @for (m of composerModes; track m.id) {
                <button
                  type="button"
                  (click)="replyMode = m.id; sendError.set('')"
                  class="wa-chip-btn"
                  [class.is-active]="replyMode === m.id">
                  {{ m.label }}
                </button>
              }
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
            } @else if (replyMode === 'media') {
              <div class="wa-stack-sm">
                <div class="wa-flex-row" style="flex-wrap: wrap; gap: 8px;">
                  <input
                    type="file"
                    accept="image/*,video/mp4,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
                    (change)="onMediaFileSelected($event)"
                    class="wa-input"
                    style="flex: 1; min-width: 210px; padding: 6px 10px;" />
                  <select [(ngModel)]="mediaType" class="wa-select" style="width: 130px;">
                    <option value="image">Photo</option>
                    <option value="document">PDF / File</option>
                    <option value="video">Video</option>
                    <option value="audio">Audio</option>
                  </select>
                </div>
                @if (isUploadingMedia()) {
                  <div style="font-size: 11.5px; color: var(--adm-text-muted);">Uploading to WhatsApp Media API...</div>
                } @else if (mediaFileName) {
                  <div class="wa-flex-between" style="font-size: 11.5px; padding: 6px 10px; border-radius: 8px; background: var(--adm-surface-alt); border: 1px solid var(--adm-border);">
                    <span>Ready: <strong>{{ mediaFileName }}</strong></span>
                    <button type="button" (click)="clearMedia()" class="wa-btn-secondary" style="padding: 2px 8px; font-size: 11px;">Clear</button>
                  </div>
                }
                <div class="wa-flex-row">
                  <input
                    type="text"
                    [(ngModel)]="mediaUrl"
                    placeholder="Or paste public HTTPS media URL..."
                    class="wa-input wa-mono"
                    style="flex: 1;" />
                  <input
                    type="text"
                    [(ngModel)]="replyText"
                    placeholder="Optional caption..."
                    class="wa-input"
                    style="flex: 1;" />
                  <button
                    type="button"
                    [disabled]="isSending() || isUploadingMedia() || (!mediaId && !mediaUrl.trim())"
                    (click)="sendReply()"
                    class="wa-btn-primary">
                    {{ isSending() ? 'Sending...' : 'Send Media' }}
                  </button>
                </div>
              </div>
            } @else if (replyMode === 'buttons') {
              <div class="wa-stack-sm">
                <input
                  type="text"
                  [(ngModel)]="replyText"
                  placeholder="Message prompt (e.g., How can we help you today?)"
                  class="wa-input" />
                <div class="wa-flex-row" style="flex-wrap: wrap; gap: 6px;">
                  @for (b of interactiveButtons; track $index) {
                    <input
                      type="text"
                      [(ngModel)]="b.title"
                      maxlength="20"
                      [placeholder]="'Button ' + ($index + 1) + ' (max 20 chars)'"
                      class="wa-input"
                      style="flex: 1; min-width: 140px;" />
                  }
                  <button
                    type="button"
                    [disabled]="isSending() || !replyText.trim()"
                    (click)="sendReply()"
                    class="wa-btn-primary">
                    {{ isSending() ? 'Sending...' : 'Send Buttons' }}
                  </button>
                </div>
              </div>
            } @else if (replyMode === 'list') {
              <div class="wa-stack-sm">
                <div class="wa-flex-row" style="gap: 8px;">
                  <input
                    type="text"
                    [(ngModel)]="replyText"
                    placeholder="Message body (e.g., Choose a 2NOMADS program:)"
                    class="wa-input"
                    style="flex: 2;" />
                  <input
                    type="text"
                    [(ngModel)]="listButtonText"
                    maxlength="20"
                    placeholder="Button label (e.g., View Courses)"
                    class="wa-input"
                    style="flex: 1;" />
                </div>
                <div class="wa-stack-sm" style="gap: 5px;">
                  @for (row of interactiveListRows; track $index) {
                    <div class="wa-flex-row" style="gap: 6px;">
                      <input
                        type="text"
                        [(ngModel)]="row.title"
                        maxlength="24"
                        [placeholder]="'Option ' + ($index + 1) + ' title'"
                        class="wa-input"
                        style="flex: 1;" />
                      <input
                        type="text"
                        [(ngModel)]="row.description"
                        maxlength="72"
                        placeholder="Short description (optional)"
                        class="wa-input"
                        style="flex: 1.5;" />
                    </div>
                  }
                </div>
                <div class="wa-flex-between">
                  <button type="button" (click)="addListRow()" class="wa-btn-secondary" [disabled]="interactiveListRows.length >= 10">+ Add Option</button>
                  <button
                    type="button"
                    [disabled]="isSending() || !replyText.trim()"
                    (click)="sendReply()"
                    class="wa-btn-primary">
                    {{ isSending() ? 'Sending...' : 'Send List' }}
                  </button>
                </div>
              </div>
            } @else if (replyMode === 'link_button') {
              <div class="wa-stack-sm">
                <input
                  type="text"
                  [(ngModel)]="replyText"
                  placeholder="Message body (e.g., Apply for Season 01 now:)"
                  class="wa-input" />
                <div class="wa-flex-row" style="gap: 8px;">
                  <input
                    type="text"
                    [(ngModel)]="linkButtonText"
                    maxlength="20"
                    placeholder="Button text (e.g., Apply Now)"
                    class="wa-input"
                    style="flex: 1;" />
                  <input
                    type="url"
                    [(ngModel)]="linkUrl"
                    placeholder="https://2nomadstudio.com/register"
                    class="wa-input wa-mono"
                    style="flex: 2;" />
                  <button
                    type="button"
                    [disabled]="isSending() || !replyText.trim() || !linkButtonText.trim() || !linkUrl.trim()"
                    (click)="sendReply()"
                    class="wa-btn-primary">
                    {{ isSending() ? 'Sending...' : 'Send Link' }}
                  </button>
                </div>
              </div>
            } @else if (replyMode === 'location') {
              <div class="wa-stack-sm">
                <div class="wa-flex-row" style="gap: 8px;">
                  <input type="text" [(ngModel)]="locationName" placeholder="Place name" class="wa-input" style="flex: 1;" />
                  <input type="number" step="0.0001" [(ngModel)]="locationLat" placeholder="Latitude" class="wa-input wa-mono" style="width: 120px;" />
                  <input type="number" step="0.0001" [(ngModel)]="locationLng" placeholder="Longitude" class="wa-input wa-mono" style="width: 120px;" />
                </div>
                <div class="wa-flex-row" style="gap: 8px;">
                  <input type="text" [(ngModel)]="locationAddress" placeholder="Full street address" class="wa-input" style="flex: 1;" />
                  <button type="button" [disabled]="isSending()" (click)="sendReply()" class="wa-btn-primary">
                    {{ isSending() ? 'Sending...' : 'Send Location' }}
                  </button>
                </div>
              </div>
            } @else if (replyMode === 'form') {
              <div class="wa-stack-sm">
                <div class="wa-flex-row" style="gap: 8px;">
                  <select [(ngModel)]="selectedFormId" class="wa-select" style="flex: 1;">
                    <option value="">-- Select a WhatsApp Form --</option>
                    @for (f of forms(); track f.id) {
                      <option [value]="f.id">{{ f.title }}{{ f.metaFlowId ? ' (Meta Flow)' : ' (CTA Link)' }}</option>
                    }
                  </select>
                  <input
                    type="text"
                    [(ngModel)]="replyText"
                    placeholder="Optional intro message..."
                    class="wa-input"
                    style="flex: 1.5;" />
                  <button
                    type="button"
                    [disabled]="isSending() || !selectedFormId"
                    (click)="sendReply()"
                    class="wa-btn-primary">
                    {{ isSending() ? 'Sending...' : 'Send Form' }}
                  </button>
                </div>
              </div>
            } @else if (replyMode === 'contact_card') {
              <div class="wa-stack-sm">
                <div class="wa-flex-row" style="gap: 8px;">
                  <input type="text" [(ngModel)]="contactCardName" placeholder="Contact name" class="wa-input" style="flex: 1;" />
                  <input type="text" [(ngModel)]="contactCardPhone" placeholder="+91 73859 33321" class="wa-input wa-mono" style="flex: 1;" />
                </div>
                <div class="wa-flex-row" style="gap: 8px;">
                  <input type="email" [(ngModel)]="contactCardEmail" placeholder="Email (optional)" class="wa-input" style="flex: 1;" />
                  <input type="text" [(ngModel)]="contactCardOrg" placeholder="Organization" class="wa-input" style="flex: 1;" />
                  <button
                    type="button"
                    [disabled]="isSending() || !contactCardName.trim() || !contactCardPhone.trim()"
                    (click)="sendReply()"
                    class="wa-btn-primary">
                    {{ isSending() ? 'Sending...' : 'Send Contact' }}
                  </button>
                </div>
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
  @Input() set initialPhone(phone: string | null) {
    if (phone) {
      this.selectConversation(phone);
    }
  }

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

  readonly composerModes: Array<{
    id: 'text' | 'template' | 'media' | 'buttons' | 'list' | 'link_button' | 'location' | 'contact_card' | 'form';
    label: string;
  }> = [
    { id: 'text', label: 'Text' },
    { id: 'template', label: 'Template' },
    { id: 'media', label: 'Photo or file' },
    { id: 'buttons', label: 'Buttons' },
    { id: 'list', label: 'List' },
    { id: 'link_button', label: 'Link button' },
    { id: 'location', label: 'Location' },
    { id: 'contact_card', label: 'Contact card' },
    { id: 'form', label: 'Form' },
  ];

  forms = signal<WhatsAppFormRecord[]>([]);
  selectedFormId = '';

  searchQuery = '';
  newChatPhone = '';
  replyMode: 'text' | 'template' | 'media' | 'buttons' | 'list' | 'link_button' | 'location' | 'contact_card' | 'form' = 'text';
  replyText = '';
  replyTemplateName = '';
  replyTemplateLanguage = 'en';
  replyTemplateParams: string[] = [];
  replyTemplateParamSpecs: TemplateVariableSpec[] = [];
  replyHeaderImageUrl = '';

  // Media state
  mediaType: 'image' | 'video' | 'audio' | 'document' = 'image';
  mediaId = '';
  mediaUrl = '';
  mediaFileName = '';
  isUploadingMedia = signal(false);

  // Interactive Buttons state
  interactiveButtons: Array<{ title: string }> = [
    { title: 'Book Studio Visit' },
    { title: 'Course Details' },
    { title: 'Talk to Mentor' },
  ];

  // Interactive List state
  listButtonText = 'View Courses';
  interactiveListRows: Array<{ title: string; description: string }> = [
    { title: 'Season 01 Masterclass', description: 'Transportation Design Flagship' },
    { title: 'Clay Modeling', description: '1:5 & 1:1 Automotive Clay' },
    { title: 'Studio Services', description: 'OEM Prototypes & 3D Scanning' },
  ];

  // Link button state
  linkButtonText = 'Apply Now';
  linkUrl = 'https://2nomadstudio.com/register';

  // Location state (2NOMADS Pune Studio)
  locationName = '2NOMADS Design Studio & Academy';
  locationAddress = 'MSEI, Plot No. T-153/1, MIDC Bhosari, Pune 411026';
  locationLat = 18.6298;
  locationLng = 73.8479;

  // Contact card state
  contactCardName = '2NOMADS Admissions';
  contactCardPhone = '+91 73859 33321';
  contactCardEmail = 'dkoren@2nomadstudio.com';
  contactCardOrg = '2NOMADS Design Studio & Academy';

  isSending = signal(false);
  sendError = signal('');

  ngOnInit(): void {
    this.loadConversations();
    this.adminApi.listWhatsAppForms().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.forms.set(res.data);
        }
      },
    });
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

  onMediaFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.sendError.set('');
    this.isUploadingMedia.set(true);

    const reader = new FileReader();
    reader.onload = () => {
      const dataBase64 = String(reader.result || '');
      this.adminApi
        .uploadWhatsAppMedia({
          fileName: file.name,
          mimeType: file.type || 'application/octet-stream',
          dataBase64,
        })
        .subscribe({
          next: (res) => {
            this.isUploadingMedia.set(false);
            if (res.success && res.data) {
              this.mediaId = res.data.mediaId;
              this.mediaUrl = res.data.mediaUrl;
              this.mediaType = res.data.mediaType;
              this.mediaFileName = res.data.fileName;
            } else {
              this.sendError.set(res.message || 'Media upload failed.');
            }
          },
          error: (err) => {
            this.isUploadingMedia.set(false);
            this.sendError.set(err?.error?.message || 'Media upload failed.');
          },
        });
    };
    reader.readAsDataURL(file);
  }

  clearMedia(): void {
    this.mediaId = '';
    this.mediaUrl = '';
    this.mediaFileName = '';
  }

  addListRow(): void {
    if (this.interactiveListRows.length < 10) {
      this.interactiveListRows.push({ title: '', description: '' });
    }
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

    const payload: Parameters<AdminApiService['sendWhatsAppReply']>[1] = {
      mode: this.replyMode,
      contactName: thread.contactName,
    };

    if (this.replyMode === 'text') {
      payload.message = this.replyText;
    } else if (this.replyMode === 'template') {
      payload.templateName = this.replyTemplateName;
      payload.languageCode = resolvedLanguage;
      payload.templateParams = this.replyTemplateParams.map((p) => p.trim());
      if (this.replyHeaderImageUrl.trim()) {
        payload.headerImageUrl = this.replyHeaderImageUrl.trim();
      }
    } else if (this.replyMode === 'media') {
      payload.mediaType = this.mediaType;
      if (this.mediaId) payload.mediaId = this.mediaId;
      if (this.mediaUrl.trim()) payload.mediaUrl = this.mediaUrl.trim();
      if (this.mediaFileName) payload.fileName = this.mediaFileName;
      if (this.replyText.trim()) payload.message = this.replyText.trim();
    } else if (this.replyMode === 'buttons') {
      payload.message = this.replyText.trim();
      payload.buttons = this.interactiveButtons
        .filter((b) => b.title.trim())
        .slice(0, 3)
        .map((b, i) => ({ id: `btn_${i + 1}`, title: b.title.trim() }));
    } else if (this.replyMode === 'list') {
      payload.message = this.replyText.trim();
      payload.listButtonText = this.listButtonText.trim() || 'View Options';
      payload.listRows = this.interactiveListRows
        .filter((r) => r.title.trim())
        .slice(0, 10)
        .map((r, i) => ({
          id: `row_${i + 1}`,
          title: r.title.trim(),
          description: r.description.trim() || undefined,
        }));
    } else if (this.replyMode === 'link_button') {
      payload.message = this.replyText.trim();
      payload.linkButtonText = this.linkButtonText.trim();
      payload.linkUrl = this.linkUrl.trim();
    } else if (this.replyMode === 'location') {
      payload.latitude = Number(this.locationLat);
      payload.longitude = Number(this.locationLng);
      payload.locationName = this.locationName.trim();
      payload.locationAddress = this.locationAddress.trim();
    } else if (this.replyMode === 'contact_card') {
      payload.contactCardName = this.contactCardName.trim();
      payload.contactCardPhone = this.contactCardPhone.trim();
      payload.contactCardEmail = this.contactCardEmail.trim() || undefined;
      payload.contactCardOrg = this.contactCardOrg.trim() || undefined;
    } else if (this.replyMode === 'form') {
      payload.formId = this.selectedFormId;
      if (this.replyText.trim()) payload.message = this.replyText.trim();
    }

    this.adminApi
      .sendWhatsAppReply(thread.phoneNumber, payload)
      .subscribe({
        next: (res) => {
          this.isSending.set(false);
          if (!res.success && res.message) {
            this.sendError.set(res.message);
          }
          this.replyText = '';
          if (this.replyMode === 'media') {
            this.clearMedia();
          }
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
