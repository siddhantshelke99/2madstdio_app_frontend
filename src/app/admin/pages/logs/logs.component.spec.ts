import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { LogsComponent } from './logs.component';
import { AdminApiService, ActivityLogRecord } from '../../services/admin-api.service';

describe('LogsComponent', () => {
  const sampleActivity: ActivityLogRecord[] = [
    {
      id: 'act-1',
      action: 'login',
      entityType: 'auth',
      entityId: 'admin-1',
      actorName: 'Studio Admin',
      actorEmail: 'admin@2nomadstudio.com',
      summary: 'Admin signed in: admin@2nomadstudio.com',
      status: 'success',
      ipAddress: '127.0.0.1',
      createdAt: '2026-12-19T10:00:00.000Z',
    },
    {
      id: 'act-2',
      action: 'create',
      entityType: 'course',
      entityId: 'course-1',
      actorName: 'Studio Admin',
      actorEmail: 'admin@2nomadstudio.com',
      summary: 'Created course: Clay Sculpting',
      status: 'success',
      createdAt: '2026-12-19T10:05:00.000Z',
    },
  ];

  const apiSpy = {
    getActivityLogs: vi.fn(),
    getLogs: vi.fn(),
  };

  beforeEach(async () => {
    apiSpy.getActivityLogs.mockReset();
    apiSpy.getLogs.mockReset();

    apiSpy.getActivityLogs.mockReturnValue(
      of({
        success: true,
        data: sampleActivity,
        pagination: { total: 2, page: 1, limit: 50, totalPages: 1 },
      })
    );
    apiSpy.getLogs.mockReturnValue(of({ success: true, data: [] }));

    await TestBed.configureTestingModule({
      imports: [LogsComponent],
      providers: [{ provide: AdminApiService, useValue: apiSpy }],
    }).compileComponents();
  });

  it('defaults to Activity Audit Logs tab and filters create/update/login/delete actions', () => {
    const fixture = TestBed.createComponent(LogsComponent);
    fixture.detectChanges();

    expect(apiSpy.getActivityLogs).toHaveBeenCalledTimes(1);
    expect(apiSpy.getLogs).toHaveBeenCalledTimes(1);

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Activity Audit Logs');
    expect(text).toContain('Admin signed in: admin@2nomadstudio.com');
    expect(text).toContain('Created course: Clay Sculpting');
    expect(fixture.nativeElement.querySelector('.table-container')).not.toBeNull();

    const detailBtn: HTMLButtonElement | null = fixture.nativeElement.querySelector('.btn-detail');
    detailBtn?.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.modal-card')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.modal-top')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.modal-actions')).not.toBeNull();

    fixture.componentInstance.selectedAction = 'delete';
    fixture.componentInstance.onActivityFilterChange();
    expect(apiSpy.getActivityLogs).toHaveBeenLastCalledWith(
      expect.objectContaining({ action: 'delete', page: 1 })
    );
  });
});
