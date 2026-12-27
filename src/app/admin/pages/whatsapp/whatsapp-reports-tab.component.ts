import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminApiService, WhatsAppReportResponse } from '../../services/admin-api.service';

@Component({
  selector: 'app-whatsapp-reports-tab',
  standalone: true,
  imports: [CommonModule],
  styleUrls: ['./whatsapp-studio.css'],
  template: `
    <div class="wa-stack-lg">
      <div class="wa-panel wa-stack-md">
        <div class="wa-panel-header">
          <div>
            <h2 class="wa-panel-title">WhatsApp Messaging Reports</h2>
            <p class="wa-panel-sub">Delivery performance, read rates, 7-day volume, and Meta error diagnostics.</p>
          </div>
          <button type="button" (click)="loadReports()" class="wa-btn-secondary">
            {{ isLoading() ? 'Loading...' : 'Refresh' }}
          </button>
        </div>

        @if (report(); as r) {
          <div class="wa-kpi-grid">
            <div class="wa-kpi-card">
              <div class="wa-kpi-label">Delivery Rate</div>
              <div class="wa-kpi-value is-green">{{ r.summary.deliveryRate }}%</div>
              <div class="wa-kpi-sub">{{ r.summary.deliveredCount }} of {{ r.summary.outboundCount }} outbound</div>
            </div>
            <div class="wa-kpi-card">
              <div class="wa-kpi-label">Read Rate</div>
              <div class="wa-kpi-value is-blue">{{ r.summary.readRate }}%</div>
              <div class="wa-kpi-sub">{{ r.summary.readCount }} messages read</div>
            </div>
            <div class="wa-kpi-card">
              <div class="wa-kpi-label">Inbound Replies</div>
              <div class="wa-kpi-value">{{ r.summary.inboundCount }}</div>
              <div class="wa-kpi-sub">{{ r.summary.aiReplyCount }} AI auto-replies sent</div>
            </div>
            <div class="wa-kpi-card">
              <div class="wa-kpi-label">Failed Dispatches</div>
              <div class="wa-kpi-value" style="color: var(--adm-red-text);">{{ r.summary.failedCount }}</div>
              <div class="wa-kpi-sub">Total tracked: {{ r.summary.totalMessages }}</div>
            </div>
          </div>

          <div class="wa-grid-12">
            <div class="wa-col-7 wa-subbox wa-stack-sm">
              <div style="font-size: 13px; font-weight: 700; color: var(--adm-text-strong);">Last 7 Days Activity</div>
              <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
                <thead>
                  <tr style="text-align: left; border-bottom: 1px solid var(--adm-border); color: var(--adm-text-muted);">
                    <th style="padding: 6px 4px;">Date</th>
                    <th style="padding: 6px 4px;">Inbound</th>
                    <th style="padding: 6px 4px;">Outbound</th>
                    <th style="padding: 6px 4px;">Failed</th>
                  </tr>
                </thead>
                <tbody>
                  @for (d of r.dailyVolume; track d.date) {
                    <tr style="border-bottom: 1px solid var(--adm-border);">
                      <td style="padding: 6px 4px;" class="wa-mono">{{ d.date }}</td>
                      <td style="padding: 6px 4px;">{{ d.inbound }}</td>
                      <td style="padding: 6px 4px;">{{ d.outbound }}</td>
                      <td style="padding: 6px 4px;" [style.color]="d.failed > 0 ? 'var(--adm-red-text)' : 'inherit'">{{ d.failed }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>

            <div class="wa-col-5 wa-subbox wa-stack-sm">
              <div style="font-size: 13px; font-weight: 700; color: var(--adm-text-strong);">Top Delivery Errors</div>
              @for (err of r.topErrors; track err.error) {
                <div style="padding: 8px; border-radius: 8px; background: var(--adm-surface-alt); border: 1px solid var(--adm-border); font-size: 11.5px;">
                  <div class="wa-flex-between">
                    <span class="wa-badge" style="color: var(--adm-red-text); border-color: var(--adm-red-border);">{{ err.count }}x</span>
                  </div>
                  <div style="margin-top: 4px; color: var(--adm-text-muted);">{{ err.error }}</div>
                </div>
              } @empty {
                <div style="padding: 20px; text-align: center; font-size: 12px; color: var(--adm-text-muted);">
                  No delivery errors recorded.
                </div>
              }
            </div>
          </div>
        }
      </div>
    </div>
  `,
})
export class WhatsAppReportsTabComponent implements OnInit {
  private adminApi = inject(AdminApiService);
  report = signal<WhatsAppReportResponse | null>(null);
  isLoading = signal(false);

  ngOnInit(): void {
    this.loadReports();
  }

  loadReports(): void {
    this.isLoading.set(true);
    this.adminApi.getWhatsAppReports().subscribe({
      next: (res) => {
        this.isLoading.set(false);
        if (res.success && res.data) {
          this.report.set(res.data);
        }
      },
      error: () => this.isLoading.set(false),
    });
  }
}
