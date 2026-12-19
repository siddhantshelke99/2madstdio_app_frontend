import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  AdminApiService,
  ActivityLogAction,
  ActivityLogRecord,
  CommunicationLogRecord,
} from '../../services/admin-api.service';

@Component({
  selector: 'app-admin-logs',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-wrap">
      
      <!-- Page Header -->
      <div class="page-top-bar">
        <div>
          <span class="kicker-pill">Audit Trail</span>
          <h1 class="page-title">Activity &amp; Communication Logs</h1>
          <p class="page-sub">Complete audit history of create, update, login, and delete actions alongside automated Email &amp; WhatsApp communications.</p>
        </div>

        <div class="top-actions">
          <button
            (click)="refreshCurrentTab()"
            class="btn-secondary">
            <svg class="w-4 h-4 text-[#ff4d1c]" [class.animate-spin]="isLoading() || isLoadingActivity()" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>Refresh Logs</span>
          </button>
        </div>
      </div>

      <!-- Tab Switcher -->
      <div class="tab-bar">
        <button
          type="button"
          class="tab-btn"
          [class.is-active]="activeTab() === 'activity'"
          (click)="switchTab('activity')">
          <span>Activity Audit Logs</span>
          <span class="tab-badge">{{ activityTotal() }}</span>
        </button>
        <button
          type="button"
          class="tab-btn"
          [class.is-active]="activeTab() === 'communication'"
          (click)="switchTab('communication')">
          <span>Communication Logs</span>
          <span class="tab-badge">{{ logs().length }}</span>
        </button>
      </div>

      @if (activeTab() === 'activity') {
        <div class="filter-bar filter-bar-4">
          <div class="filter-group">
            <label class="filter-label">Action</label>
            <select [(ngModel)]="selectedAction" (ngModelChange)="onActivityFilterChange()" class="filter-select">
              <option value="">All Actions</option>
              <option value="create">Create</option>
              <option value="update">Update</option>
              <option value="login">Login</option>
              <option value="delete">Delete</option>
            </select>
          </div>

          <div class="filter-group">
            <label class="filter-label">Entity</label>
            <select [(ngModel)]="selectedEntityType" (ngModelChange)="onActivityFilterChange()" class="filter-select">
              <option value="">All Entities</option>
              <option value="auth">Auth</option>
              <option value="student">Student</option>
              <option value="inquiry">Inquiry</option>
              <option value="course">Course</option>
              <option value="communication">Communication</option>
              <option value="whatsapp_template">WhatsApp Template</option>
              <option value="whatsapp_campaign">WhatsApp Campaign</option>
              <option value="whatsapp_bot">WhatsApp Bot</option>
              <option value="whatsapp_message">WhatsApp Message</option>
            </select>
          </div>

          <div class="filter-group">
            <label class="filter-label">Status</label>
            <select [(ngModel)]="selectedActivityStatus" (ngModelChange)="onActivityFilterChange()" class="filter-select">
              <option value="">All Statuses</option>
              <option value="success">Success</option>
              <option value="failed">Failed</option>
            </select>
          </div>

          <div class="filter-group filter-group-search">
            <label class="filter-label">Search</label>
            <input
              type="text"
              [(ngModel)]="activitySearch"
              (ngModelChange)="onActivitySearchInput()"
              (keyup.enter)="loadActivityLogs(1)"
              placeholder="Search actor, summary, entity, IP..."
              class="filter-input" />
          </div>
        </div>

        <div class="table-container">
          <div class="overflow-x-auto">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Action</th>
                  <th>Entity</th>
                  <th>Summary</th>
                  <th>Actor</th>
                  <th>Status</th>
                  <th class="text-right">Details</th>
                </tr>
              </thead>
              <tbody>
                @for (item of activityLogs(); track item.id) {
                  <tr class="table-row">
                    <td class="date-cell">{{ item.createdAt | date:'medium' }}</td>
                    <td>
                      <span class="action-badge" [class]="'action-' + item.action">
                        {{ item.action | uppercase }}
                      </span>
                    </td>
                    <td>
                      <span class="type-pill">{{ formatEntityType(item.entityType) }}</span>
                      @if (item.entityId) {
                        <span class="mono-id ml-1.5" [title]="item.entityId">{{ shortId(item.entityId) }}</span>
                      }
                    </td>
                    <td class="summary-cell">{{ item.summary }}</td>
                    <td>
                      <div class="actor-name">{{ item.actorName || item.actorEmail || 'Public / System' }}</div>
                      @if (item.actorEmail && item.actorName) {
                        <div class="actor-sub">{{ item.actorEmail }}</div>
                      }
                      @if (item.ipAddress) {
                        <div class="actor-sub font-mono">{{ item.ipAddress }}</div>
                      }
                    </td>
                    <td>
                      @if (item.status === 'success') {
                        <span class="status-sent">✓ SUCCESS</span>
                      } @else {
                        <span class="status-failed">✕ FAILED</span>
                      }
                    </td>
                    <td class="text-right">
                      <button type="button" (click)="activeActivityLog.set(item)" class="btn-detail">
                        View Metadata
                      </button>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="7" class="empty-table-cell">
                      @if (isLoadingActivity()) {
                        Loading activity audit logs...
                      } @else {
                        No activity audit logs match your selected filters.
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          @if (activityTotalPages() > 1) {
            <div class="pagination-bar">
              <span class="pagination-meta">
                Page {{ activityPage() }} of {{ activityTotalPages() }} · {{ activityTotal() }} events
              </span>
              <div class="pagination-actions">
                <button
                  type="button"
                  [disabled]="activityPage() <= 1 || isLoadingActivity()"
                  (click)="loadActivityLogs(activityPage() - 1)"
                  class="btn-detail">
                  ← Previous
                </button>
                <button
                  type="button"
                  [disabled]="activityPage() >= activityTotalPages() || isLoadingActivity()"
                  (click)="loadActivityLogs(activityPage() + 1)"
                  class="btn-detail">
                  Next →
                </button>
              </div>
            </div>
          }
        </div>
      } @else {
        <!-- Filters Toolbar -->
      <div class="filter-bar">
        <div class="filter-group">
          <label class="filter-label">Channel</label>
          <select
            [(ngModel)]="selectedChannel"
            (ngModelChange)="onFilterChange()"
            class="filter-select">
            <option value="">All Channels</option>
            <option value="email">Email</option>
            <option value="whatsapp">WhatsApp</option>
          </select>
        </div>

        <div class="filter-group">
          <label class="filter-label">Status</label>
          <select
            [(ngModel)]="selectedStatus"
            (ngModelChange)="onFilterChange()"
            class="filter-select">
            <option value="">All Statuses</option>
            <option value="sent">Sent Successfully</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        <div class="filter-group">
          <label class="filter-label">Recipient Target</label>
          <select
            [(ngModel)]="selectedRecipientType"
            (ngModelChange)="onFilterChange()"
            class="filter-select">
            <option value="">All Recipients</option>
            <option value="student">Student Registrations</option>
            <option value="inquiry">Client Inquiries</option>
          </select>
        </div>
      </div>

      <!-- LOGS TABLE -->
      <div class="table-container">
        <div class="overflow-x-auto">
          <table class="data-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Channel</th>
                <th>Recipient</th>
                <th>Template / Event</th>
                <th>Status</th>
                <th class="text-right">Payload Details</th>
              </tr>
            </thead>
            <tbody>
              @for (log of logs(); track log.id) {
                <tr class="table-row">
                  
                  <!-- Timestamp -->
                  <td class="date-cell">
                    {{ log.sentAt | date:'medium' }}
                  </td>

                  <!-- Channel Badge -->
                  <td>
                    @if (log.channel === 'email') {
                      <span class="channel-badge email-badge">
                        <svg class="w-3.5 h-3.5 text-[#ff4d1c]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        <span>EMAIL</span>
                      </span>
                    } @else {
                      <span class="channel-badge wa-badge">
                        <svg class="w-3 h-3 fill-current" viewBox="0 0 24 24">
                          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
                        </svg>
                        <span>WHATSAPP</span>
                      </span>
                    }
                  </td>

                  <!-- Recipient -->
                  <td>
                    <span class="type-pill mr-1.5">{{ log.recipientType }}</span>
                    <span class="mono-id" title="{{ log.recipientId }}">
                      {{ log.recipientId.substring(0, 8) }}...
                    </span>
                  </td>

                  <!-- Template Name -->
                  <td class="font-mono text-xs" style="color: var(--adm-text-strong);">
                    {{ formatTemplateName(log.templateName) }}
                  </td>

                  <!-- Status -->
                  <td>
                    @if (log.status === 'sent') {
                      <span class="status-sent">● SENT</span>
                    } @else {
                      <span class="status-failed" title="{{ log.errorMessage }}">✕ FAILED</span>
                    }
                  </td>

                  <!-- Details Button -->
                  <td class="actions-cell">
                    <button
                      (click)="openDetailModal(log)"
                      class="btn-detail">
                      View Payload
                    </button>
                  </td>

                </tr>
              } @empty {
                <tr>
                  <td colspan="6" class="empty-table-cell">
                    No communication logs found matching the filter criteria.
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <!-- LOG PAYLOAD MODAL -->
      }

      @if (activeActivityLog(); as act) {
        <div class="modal-backdrop" (click)="activeActivityLog.set(null)">
          <div class="modal-card max-w-2xl" (click)="$event.stopPropagation()">
            <div class="modal-top">
              <div>
                <span class="kicker-pill">Audit Event Metadata</span>
                <h3 class="modal-title">{{ act.action | uppercase }} · {{ formatEntityType(act.entityType) }}</h3>
              </div>
              <button (click)="activeActivityLog.set(null)" class="btn-close">✕</button>
            </div>
            <div class="modal-body space-y-2.5">
              <div class="modal-row"><span class="m-label">Action:</span><span class="m-val uppercase font-bold">{{ act.action }}</span></div>
              <div class="modal-row"><span class="m-label">Entity Type:</span><span class="m-val">{{ formatEntityType(act.entityType) }} ({{ act.entityType }})</span></div>
              @if (act.entityId) {
                <div class="modal-row"><span class="m-label">Entity ID:</span><span class="m-val font-mono text-xs">{{ act.entityId }}</span></div>
              }
              <div class="modal-row">
                <span class="m-label">Status:</span>
                <span class="m-val font-bold" [class.text-emerald]="act.status === 'success'" [class.text-rose]="act.status === 'failed'">{{ act.status | uppercase }}</span>
              </div>
              <div class="modal-row"><span class="m-label">Timestamp:</span><span class="m-val">{{ act.createdAt | date:'medium' }}</span></div>
              <div class="modal-row"><span class="m-label">Actor:</span><span class="m-val">{{ act.actorName || 'Public / System' }} @if (act.actorEmail) { ({{ act.actorEmail }}) }</span></div>
              @if (act.ipAddress) {
                <div class="modal-row"><span class="m-label">IP Address:</span><span class="m-val font-mono text-xs">{{ act.ipAddress }}</span></div>
              }
              @if (act.userAgent) {
                <div class="modal-row"><span class="m-label">User-Agent:</span><span class="m-val text-xs font-normal">{{ act.userAgent }}</span></div>
              }

              <div class="payload-box">
                <div class="payload-title">Summary:</div>
                <p class="text-xs m-0" style="color: var(--adm-text);">{{ act.summary }}</p>
              </div>

              @if (act.metadata) {
                <div class="payload-box">
                  <div class="payload-title">Captured Metadata JSON:</div>
                  <pre class="code-pre">{{ act.metadata | json }}</pre>
                </div>
              }
            </div>
            <div class="modal-actions">
              <button (click)="activeActivityLog.set(null)" class="btn-secondary">Close</button>
            </div>
          </div>
        </div>
      }

      @if (activeLog(); as log) {
        <div class="modal-backdrop" (click)="activeLog.set(null)">
          <div class="modal-card max-w-lg" (click)="$event.stopPropagation()">
            <div class="modal-top">
              <div>
                <span class="kicker-pill">Payload Details</span>
                <h3 class="modal-title">{{ log.templateName }}</h3>
              </div>
              <button (click)="activeLog.set(null)" class="btn-close">✕</button>
            </div>

            <div class="modal-body space-y-3">
              <div class="modal-row"><span class="m-label">Channel:</span><span class="m-val uppercase font-bold">{{ log.channel }}</span></div>
              <div class="modal-row"><span class="m-label">Status:</span><span class="m-val font-bold" [class.text-emerald]="log.status === 'sent'" [class.text-rose]="log.status === 'failed'">{{ log.status }}</span></div>
              <div class="modal-row"><span class="m-label">Timestamp:</span><span class="m-val">{{ log.sentAt | date:'medium' }}</span></div>
              <div class="modal-row"><span class="m-label">Recipient ID:</span><span class="m-val font-mono text-xs">{{ log.recipientId }}</span></div>

              @if (log.errorMessage) {
                <div class="error-box">
                  <strong>Error Message:</strong> {{ log.errorMessage }}
                </div>
              }

              <div class="payload-box">
                <div class="payload-title">Dispatched Payload JSON:</div>
                <pre class="code-pre">{{ log.payload | json }}</pre>
              </div>
            </div>

            <div class="modal-actions">
              <button (click)="activeLog.set(null)" class="btn-secondary">Close</button>
            </div>
          </div>
        </div>
      }

    </div>
  `,
  styles: [`
    .tab-bar {
      display: inline-flex;
      flex-wrap: wrap;
      gap: 6px;
      padding: 5px;
      margin-bottom: 20px;
      background: var(--adm-card-bg);
      border: 1px solid var(--adm-border);
      border-radius: 10px;
    }
    .tab-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 14px;
      border-radius: 7px;
      border: none;
      background: transparent;
      color: var(--adm-text-muted);
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .tab-btn:hover { background: var(--adm-surface); color: var(--adm-text-strong); }
    .tab-btn.is-active { background: #ff4d1c; color: #ffffff; font-weight: 700; }
    .tab-badge {
      font-size: 10.5px;
      font-weight: 700;
      padding: 1px 7px;
      border-radius: 999px;
      background: var(--adm-surface);
      color: var(--adm-text-secondary);
    }
    .tab-btn.is-active .tab-badge { background: rgba(255, 255, 255, 0.22); color: #ffffff; }
    .filter-group-search { min-width: 0; }
    .filter-input {
      background: var(--adm-input-bg);
      border: 1px solid var(--adm-border);
      border-radius: 8px;
      padding: 10px 14px;
      font-size: 12px;
      color: var(--adm-text-strong);
      width: 100%;
      outline: none;
    }
    .filter-input:focus { border-color: #ff4d1c; }
    .action-badge {
      display: inline-block;
      padding: 3px 8px;
      border-radius: 5px;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.05em;
    }
    .action-create { background: var(--adm-green-bg); color: var(--adm-green-text); border: 1px solid var(--adm-green-border); }
    .action-update { background: var(--adm-blue-bg); color: var(--adm-blue-text); border: 1px solid var(--adm-blue-border); }
    .action-login { background: var(--adm-purple-bg); color: var(--adm-purple-text); border: 1px solid var(--adm-purple-border); }
    .action-delete { background: var(--adm-red-bg); color: var(--adm-red-text); border: 1px solid var(--adm-red-border); }
    .mono-id { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: var(--adm-text-muted); }
    .summary-cell { font-weight: 600; color: var(--adm-text-strong); max-width: 340px; }
    .actor-name { font-size: 12.5px; font-weight: 600; color: var(--adm-text-strong); }
    .actor-sub { font-size: 11px; color: var(--adm-text-muted); margin-top: 2px; }
    .pagination-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 16px;
      border-top: 1px solid var(--adm-border);
      background: var(--adm-card-alt-bg);
    }
    .pagination-meta { font-size: 12px; color: var(--adm-text-muted); }
    .pagination-actions { display: flex; gap: 8px; }
    .error-box {
      padding: 12px;
      border-radius: 8px;
      background: var(--adm-red-bg);
      border: 1px solid var(--adm-red-border);
      color: var(--adm-red-text);
      font-size: 12px;
    }
    .payload-box {
      padding: 14px;
      border-radius: 8px;
      background: var(--adm-card-alt-bg);
      border: 1px solid var(--adm-border);
      font-size: 12px;
    }
    .payload-title {
      font-size: 10px;
      text-transform: uppercase;
      font-weight: 700;
      color: var(--adm-text-muted);
      margin-bottom: 6px;
    }
    .code-pre {
      font-family: 'JetBrains Mono', monospace;
      font-size: 11px;
      color: var(--adm-code-text);
      background: var(--adm-code-bg);
      overflow-x: auto;
      padding: 8px 10px;
      border-radius: 6px;
      margin: 0;
    }
    .page-wrap {
      padding: 32px;
      max-width: 1440px;
      margin: 0 auto;
      font-family: 'Neurial Grotesk', -apple-system, sans-serif;
      color: var(--adm-text);
    }

    .page-top-bar {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 16px;
      padding-bottom: 24px;
      margin-bottom: 28px;
      border-bottom: 1px solid var(--adm-border);
      flex-wrap: wrap;
    }
    .kicker-pill {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: #ff4d1c;
      display: inline-block;
      margin-bottom: 6px;
    }
    .page-title {
      font-size: 26px;
      font-weight: 800;
      letter-spacing: -0.02em;
      color: var(--adm-text-strong);
      margin: 0 0 6px;
      line-height: 1.2;
    }
    .page-sub {
      font-size: 13px;
      color: var(--adm-text-muted);
      margin: 0;
    }

    .btn-secondary {
      background: var(--adm-surface);
      border: 1px solid var(--adm-border-strong);
      border-radius: 8px;
      padding: 8px 16px;
      color: var(--adm-text-secondary);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    .btn-secondary:hover { background: var(--adm-surface-hover); color: var(--adm-text-strong); }

    /* FILTERS */
    .filter-bar {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 16px;
      margin-bottom: 24px;
    }
    .filter-bar-4 {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
    .filter-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .filter-label {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--adm-text-muted);
    }
    .filter-select {
      background: var(--adm-input-bg);
      border: 1px solid var(--adm-border);
      border-radius: 8px;
      padding: 10px 14px;
      font-size: 12px;
      color: var(--adm-text-strong);
      outline: none;
      cursor: pointer;
    }

    /* TABLE */
    .table-container {
      background: var(--adm-card-bg);
      border: 1px solid var(--adm-border);
      border-radius: 12px;
      overflow: hidden;
      box-shadow: var(--adm-shadow);
    }
    .data-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      font-size: 13px;
    }
    .data-table thead {
      background: var(--adm-thead-bg);
      border-bottom: 1px solid var(--adm-border);
    }
    .data-table th {
      padding: 14px 16px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--adm-text-muted);
    }
    .data-table td {
      padding: 14px 16px;
      border-bottom: 1px solid var(--adm-border-subtle);
      color: var(--adm-text);
      vertical-align: middle;
    }
    .table-row:hover { background: var(--adm-item-hover); }

    .date-cell { font-size: 11px; color: var(--adm-text-muted); white-space: nowrap; font-family: 'JetBrains Mono', monospace; }

    .channel-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 3px 8px;
      border-radius: 4px;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.05em;
    }
    .email-badge { background: var(--adm-surface); color: var(--adm-text-secondary); border: 1px solid var(--adm-border); }
    .wa-badge { background: var(--adm-green-bg); color: var(--adm-green-text); border: 1px solid var(--adm-green-border); }

    .type-pill {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      background: var(--adm-surface);
      border: 1px solid var(--adm-border);
      padding: 2px 6px;
      border-radius: 4px;
      color: var(--adm-text-muted);
    }

    .status-sent {
      font-size: 11px;
      font-weight: 700;
      color: var(--adm-green-text);
      font-family: 'JetBrains Mono', monospace;
    }
    .status-failed {
      font-size: 11px;
      font-weight: 700;
      color: var(--adm-red-text);
      font-family: 'JetBrains Mono', monospace;
    }

    .actions-cell { text-align: right; white-space: nowrap; }
    .btn-detail {
      background: var(--adm-surface);
      border: 1px solid var(--adm-border-strong);
      color: var(--adm-text-strong);
      font-size: 11px;
      font-weight: 600;
      padding: 5px 12px;
      border-radius: 6px;
      cursor: pointer;
    }
    .btn-detail:hover { background: var(--adm-surface-hover); border-color: var(--adm-border-strong); }

    .empty-table-cell { padding: 40px; text-align: center; color: var(--adm-text-muted); font-style: italic; }

    /* MODAL */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 50;
      background: var(--adm-modal-backdrop);
      backdrop-filter: blur(8px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    .modal-card {
      background: var(--adm-modal-bg);
      border: 1px solid var(--adm-border-strong);
      border-radius: 14px;
      width: 100%;
      max-height: 88vh;
      display: flex;
      flex-direction: column;
      padding: 24px;
      box-shadow: var(--adm-modal-shadow);
    }
    .modal-body {
      overflow-y: auto;
      flex: 1;
      padding-right: 4px;
    }
    .modal-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 14px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--adm-border);
      flex-shrink: 0;
    }
    .modal-title { font-size: 18px; font-weight: 700; color: var(--adm-text-strong); margin: 4px 0 0; }
    .btn-close { background: none; border: none; color: var(--adm-text-muted); font-size: 16px; cursor: pointer; padding: 4px; }
    .btn-close:hover { color: var(--adm-text-strong); }

    .modal-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      font-size: 13px;
      padding: 6px 0;
      border-bottom: 1px solid var(--adm-border-subtle);
    }
    .m-label { color: var(--adm-text-muted); flex-shrink: 0; }
    .m-val {
      color: var(--adm-text-strong);
      font-weight: 600;
      text-align: right;
      word-break: break-word;
      overflow-wrap: anywhere;
      max-width: 72%;
    }
    .text-emerald { color: var(--adm-green-text); }
    .text-rose { color: var(--adm-red-text); }

    .modal-actions {
      margin-top: 16px;
      padding-top: 14px;
      border-top: 1px solid var(--adm-border);
      display: flex;
      justify-content: flex-end;
      flex-shrink: 0;
    }

    @media (max-width: 1024px) {
      .filter-bar-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 768px) {
      .filter-bar, .filter-bar-4 { grid-template-columns: 1fr; }
      .page-wrap { padding: 20px 16px; }
      .modal-row { flex-direction: column; gap: 4px; }
      .m-val { text-align: left; max-width: 100%; }
    }
  `],
})
export class LogsComponent implements OnInit {
  private adminApi = inject(AdminApiService);

  activeTab = signal<'activity' | 'communication'>('activity');

  logs = signal<CommunicationLogRecord[]>([]);
  isLoading = signal(true);
  selectedChannel = '';
  selectedStatus = '';
  selectedRecipientType = '';

  activeLog = signal<CommunicationLogRecord | null>(null);

  activityLogs = signal<ActivityLogRecord[]>([]);
  isLoadingActivity = signal(true);
  selectedAction: ActivityLogAction | '' = '';
  selectedEntityType = '';
  selectedActivityStatus: 'success' | 'failed' | '' = '';
  activitySearch = '';
  activityPage = signal(1);
  activityTotalPages = signal(1);
  activityTotal = signal(0);
  activeActivityLog = signal<ActivityLogRecord | null>(null);
  private searchTimer?: ReturnType<typeof setTimeout>;

  ngOnInit(): void {
    this.loadActivityLogs(1);
    this.loadLogs();
  }

  switchTab(tab: 'activity' | 'communication'): void {
    this.activeTab.set(tab);
  }

  refreshCurrentTab(): void {
    if (this.activeTab() === 'activity') {
      this.loadActivityLogs(this.activityPage());
    } else {
      this.loadLogs();
    }
  }

  loadActivityLogs(page = 1): void {
    this.isLoadingActivity.set(true);
    this.adminApi
      .getActivityLogs({
        action: this.selectedAction,
        entityType: this.selectedEntityType || undefined,
        status: this.selectedActivityStatus,
        search: this.activitySearch.trim() || undefined,
        page,
        limit: 50,
      })
      .subscribe({
        next: (res) => {
          this.isLoadingActivity.set(false);
          this.activityLogs.set(res.data || []);
          const pagination = (res as any).pagination;
          this.activityPage.set(pagination?.page ?? page);
          this.activityTotalPages.set(pagination?.totalPages ?? 1);
          this.activityTotal.set(pagination?.total ?? (res.data?.length || 0));
        },
        error: () => {
          this.isLoadingActivity.set(false);
        },
      });
  }

  onActivityFilterChange(): void {
    this.loadActivityLogs(1);
  }

  onActivitySearchInput(): void {
    if (this.searchTimer) clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => {
      this.loadActivityLogs(1);
    }, 250);
  }

  formatEntityType(entityType: string): string {
    return entityType
      .split('_')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  }

  shortId(id: string): string {
    return id.length > 10 ? `${id.substring(0, 8)}...` : id;
  }

  loadLogs(): void {
    this.isLoading.set(true);
    this.adminApi
      .getLogs({
        channel: this.selectedChannel || undefined,
        status: this.selectedStatus || undefined,
        recipientType: this.selectedRecipientType || undefined,
      })
      .subscribe({
        next: (res) => {
          if (res.data) this.logs.set(res.data);
          this.isLoading.set(false);
        },
        error: (err) => {
          console.error('Failed to load logs:', err);
          this.isLoading.set(false);
        },
      });
  }

  onFilterChange(): void {
    this.loadLogs();
  }

  formatTemplateName(name: string): string {
    return name
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  }

  openDetailModal(log: CommunicationLogRecord): void {
    this.activeLog.set(log);
  }
}
