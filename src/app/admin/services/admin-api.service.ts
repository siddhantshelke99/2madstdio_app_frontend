import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../../models/api.model';
import { Course } from '../../models/course.model';

export interface DashboardStats {
  courses: {
    total: number;
    published: number;
  };
  students: {
    total: number;
    byStatus: {
      new: number;
      contacted: number;
      enrolled: number;
      dropped: number;
    };
    totalEnrolledRevenue: number;
  };
  inquiries: {
    total: number;
    byStatus: {
      open: number;
      resolved: number;
    };
    byType: {
      studio_project: number;
      academy_general: number;
    };
  };
  recentStudents: StudentRecord[];
  recentInquiries: InquiryRecord[];
}

export type StudentStatus = 'new' | 'contacted' | 'enrolled' | 'dropped';

export interface StudentRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  whatsappNumber?: string | null;
  courseId: string;
  status: StudentStatus;
  notes?: string | null;
  registeredAt: string;
  course?: {
    id: string;
    title: string;
    slug: string;
    fee: number;
    duration: string;
    mode: string;
  };
}

export type InquiryStatus = 'open' | 'resolved';
export type InquiryType = 'studio_project' | 'academy_general';

export interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: InquiryType;
  message: string;
  status: InquiryStatus;
  createdAt: string;
}

export interface CommunicationLogRecord {
  id: string;
  recipientType: 'student' | 'inquiry';
  recipientId: string;
  channel: 'email' | 'whatsapp';
  templateName: string;
  payload: Record<string, any>;
  status: 'sent' | 'failed';
  errorMessage?: string | null;
  sentAt: string;
}

export type ActivityLogAction = 'create' | 'update' | 'delete' | 'login';

export interface ActivityLogRecord {
  id: string;
  action: ActivityLogAction;
  entityType: string;
  entityId?: string | null;
  actorId?: string | null;
  actorName?: string | null;
  actorEmail?: string | null;
  summary: string;
  status: 'success' | 'failed';
  ipAddress?: string | null;
  userAgent?: string | null;
  metadata?: Record<string, any> | null;
  createdAt: string;
  updatedAt?: string;
}

export interface SendMessagePayload {
  recipientType: 'student' | 'inquiry';
  recipientId: string;
  channel: 'email' | 'whatsapp';
  subject?: string;
  message: string;
  templateName?: string;
}

export interface WhatsAppHubStatusResponse {
  meta: {
    mockMode: boolean;
    connected: boolean;
    phoneNumberId: string | null;
    wabaId: string | null;
    apiVersion: string;
    phone?: Record<string, any> | null;
    waba?: Record<string, any> | null;
  };
  stats: {
    totalCampaigns: number;
    totalMessages: number;
    inboundMessages: number;
    aiReplies: number;
    distinctThreads: number;
    sentCampaignDeliveries: number;
    deliveredCampaignCount: number;
    readCampaignCount: number;
  };
  botConfig: WhatsAppBotConfigRecord;
}

export interface WhatsAppTemplateRecord {
  id: string;
  name: string;
  status: string;
  category: string;
  language: string;
  parameter_format?: 'POSITIONAL' | 'NAMED' | string;
  components: Array<{
    type: string;
    format?: string;
    text?: string;
    example?: Record<string, any>;
    buttons?: Array<{ type: string; text: string; url?: string; example?: string[] }>;
  }>;
  rejected_reason?: string;
}

export interface AudienceRecipientCandidate {
  recipientName: string;
  hasCustomName?: boolean;
  phoneNumber: string;
  sourceType: 'student' | 'inquiry' | 'custom';
  sourceId: string | null;
  courseTitle?: string;
}

export interface CustomRecipientPayload {
  name?: string | null;
  phone: string;
}

export interface WhatsAppCampaignRecord {
  id: string;
  name: string;
  description?: string | null;
  audienceSource: 'students' | 'inquiries' | 'all_crm' | 'custom_numbers';
  audienceFilters: Record<string, any>;
  messageMode: 'template' | 'text';
  templateName?: string | null;
  languageCode: string;
  templateParams: string[];
  messageBody?: string | null;
  status: 'draft' | 'running' | 'completed' | 'partial' | 'failed';
  totalRecipients: number;
  sentCount: number;
  deliveredCount: number;
  readCount: number;
  failedCount: number;
  createdBy?: string | null;
  launchedAt?: string | null;
  completedAt?: string | null;
  createdAt: string;
}

export interface WhatsAppCampaignRecipientRecord {
  id: string;
  campaignId: string;
  recipientName?: string | null;
  phoneNumber: string;
  sourceType: 'student' | 'inquiry' | 'custom';
  resolvedParams: string[];
  waMessageId?: string | null;
  status: 'pending' | 'sent' | 'delivered' | 'read' | 'failed';
  errorMessage?: string | null;
  sentAt?: string | null;
}

export interface WhatsAppConversationSummary {
  phoneNumber: string;
  contactName: string;
  crmType: 'student' | 'inquiry' | null;
  crmDetail: string | null;
  lastMessage: string;
  lastDirection: 'inbound' | 'outbound';
  lastStatus: string;
  lastIsAi: boolean;
  lastTimestamp: string;
  messageCount: number;
  isAiPaused: boolean;
}

export interface WhatsAppMessageRecord {
  id: string;
  waMessageId?: string | null;
  phoneNumber: string;
  contactName?: string | null;
  direction: 'inbound' | 'outbound';
  messageType: string;
  body: string;
  templateName?: string | null;
  isAiGenerated: boolean;
  status: 'received' | 'queued' | 'sent' | 'delivered' | 'read' | 'failed';
  errorMessage?: string | null;
  timestamp: string;
}

export interface WaQuickReplyRule {
  label?: string;
  keywords: string[];
  reply: string;
}

export interface WhatsAppBotConfigRecord {
  id: string;
  isEnabled: boolean;
  provider: 'gemini' | 'openai' | 'rule_based';
  hasApiKey: boolean;
  apiKeyMasked: string | null;
  modelName: string;
  systemPrompt: string;
  includeCourseCatalog: boolean;
  fallbackMessage: string;
  maxContextMessages: number;
  handoffKeywords: string[];
  pausedPhones: string[];
  quickReplies: WaQuickReplyRule[];
  updatedAt?: string;
}

@Injectable({
  providedIn: 'root',
})
export class AdminApiService {
  private http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  /**
   * Get KPI metrics & overview stats
   */
  getStats(): Observable<ApiResponse<DashboardStats>> {
    return this.http.get<ApiResponse<DashboardStats>>(`${this.baseUrl}/dashboard/stats`);
  }

  // --- Students Management ---

  getStudents(filters?: {
    status?: string;
    courseId?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Observable<ApiResponse<StudentRecord[]>> {
    let params = new HttpParams();
    if (filters?.status) params = params.set('status', filters.status);
    if (filters?.courseId) params = params.set('courseId', filters.courseId);
    if (filters?.search) params = params.set('search', filters.search);
    if (filters?.page) params = params.set('page', filters.page.toString());
    if (filters?.limit) params = params.set('limit', filters.limit.toString());

    return this.http.get<ApiResponse<StudentRecord[]>>(`${this.baseUrl}/admin/students`, { params });
  }

  updateStudentStatus(
    id: string,
    status: StudentStatus,
    notes?: string | null
  ): Observable<ApiResponse<StudentRecord>> {
    return this.http.patch<ApiResponse<StudentRecord>>(
      `${this.baseUrl}/admin/students/${id}/status`,
      { status, notes }
    );
  }

  // --- Courses CRUD ---

  getCourses(filters?: {
    isPublished?: boolean;
    search?: string;
    page?: number;
    limit?: number;
  }): Observable<ApiResponse<Course[]>> {
    let params = new HttpParams();
    if (filters?.isPublished !== undefined)
      params = params.set('isPublished', filters.isPublished.toString());
    if (filters?.search) params = params.set('search', filters.search);
    if (filters?.page) params = params.set('page', filters.page.toString());
    if (filters?.limit) params = params.set('limit', filters.limit.toString());

    return this.http.get<ApiResponse<Course[]>>(`${this.baseUrl}/admin/courses`, { params });
  }

  createCourse(courseData: Partial<Course>): Observable<ApiResponse<Course>> {
    return this.http.post<ApiResponse<Course>>(`${this.baseUrl}/admin/courses`, courseData);
  }

  updateCourse(id: string, courseData: Partial<Course>): Observable<ApiResponse<Course>> {
    return this.http.put<ApiResponse<Course>>(`${this.baseUrl}/admin/courses/${id}`, courseData);
  }

  deleteCourse(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.baseUrl}/admin/courses/${id}`);
  }

  // --- Inquiries Management ---

  getInquiries(filters?: {
    status?: string;
    type?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Observable<ApiResponse<InquiryRecord[]>> {
    let params = new HttpParams();
    if (filters?.status) params = params.set('status', filters.status);
    if (filters?.type) params = params.set('type', filters.type);
    if (filters?.search) params = params.set('search', filters.search);
    if (filters?.page) params = params.set('page', filters.page.toString());
    if (filters?.limit) params = params.set('limit', filters.limit.toString());

    return this.http.get<ApiResponse<InquiryRecord[]>>(`${this.baseUrl}/admin/inquiries`, { params });
  }

  updateInquiryStatus(id: string, status: InquiryStatus): Observable<ApiResponse<InquiryRecord>> {
    return this.http.patch<ApiResponse<InquiryRecord>>(
      `${this.baseUrl}/admin/inquiries/${id}/status`,
      { status }
    );
  }

  // --- Communications ---

  sendCommunication(payload: SendMessagePayload): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.baseUrl}/communications/send`, payload);
  }

  getCommunicationLogs(filters?: {
    recipientId?: string;
    recipientType?: string;
    channel?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Observable<ApiResponse<CommunicationLogRecord[]>> {
    let params = new HttpParams();
    if (filters?.recipientId) params = params.set('recipientId', filters.recipientId);
    if (filters?.recipientType) params = params.set('recipientType', filters.recipientType);
    if (filters?.channel) params = params.set('channel', filters.channel);
    if (filters?.status) params = params.set('status', filters.status);
    if (filters?.page) params = params.set('page', filters.page.toString());
    if (filters?.limit) params = params.set('limit', filters.limit.toString());

    return this.http.get<ApiResponse<CommunicationLogRecord[]>>(
      `${this.baseUrl}/communications/logs`,
      { params }
    );
  }

  getLogs(filters?: {
    recipientId?: string;
    recipientType?: string;
    channel?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Observable<ApiResponse<CommunicationLogRecord[]>> {
    return this.getCommunicationLogs(filters);
  }

  getActivityLogs(filters?: {
    action?: ActivityLogAction | '';
    entityType?: string;
    status?: 'success' | 'failed' | '';
    search?: string;
    page?: number;
    limit?: number;
  }): Observable<ApiResponse<ActivityLogRecord[]>> {
    let params = new HttpParams();
    if (filters?.action) params = params.set('action', filters.action);
    if (filters?.entityType) params = params.set('entityType', filters.entityType);
    if (filters?.status) params = params.set('status', filters.status);
    if (filters?.search) params = params.set('search', filters.search);
    if (filters?.page) params = params.set('page', filters.page.toString());
    if (filters?.limit) params = params.set('limit', filters.limit.toString());

    return this.http.get<ApiResponse<ActivityLogRecord[]>>(
      `${this.baseUrl}/admin/logs/activity`,
      { params }
    );
  }

  // --- WhatsApp Studio (Bulk Campaigns, Inbox, Templates, AI Chatbot) ---

  getWhatsAppStatus(): Observable<ApiResponse<WhatsAppHubStatusResponse>> {
    return this.http.get<ApiResponse<WhatsAppHubStatusResponse>>(
      `${this.baseUrl}/admin/whatsapp/status`
    );
  }

  sendQuickWhatsAppTest(payload: {
    phoneNumber: string;
    mode: 'text' | 'template';
    message?: string;
    templateName?: string;
    languageCode?: string;
    templateParams?: string[];
    headerImageUrl?: string;
  }): Observable<ApiResponse<WhatsAppMessageRecord>> {
    return this.http.post<ApiResponse<WhatsAppMessageRecord>>(
      `${this.baseUrl}/admin/whatsapp/test-send`,
      payload
    );
  }

  getWhatsAppTemplates(): Observable<ApiResponse<WhatsAppTemplateRecord[]>> {
    return this.http.get<ApiResponse<WhatsAppTemplateRecord[]>>(
      `${this.baseUrl}/admin/whatsapp/templates`
    );
  }

  createWhatsAppTemplate(payload: {
    name: string;
    category: 'UTILITY' | 'MARKETING' | 'AUTHENTICATION';
    language: string;
    headerText?: string;
    bodyText: string;
    bodyExamples?: string[];
    footerText?: string;
    buttonText?: string;
    buttonUrl?: string;
  }): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(
      `${this.baseUrl}/admin/whatsapp/templates`,
      payload
    );
  }

  deleteWhatsAppTemplate(name: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(
      `${this.baseUrl}/admin/whatsapp/templates/${encodeURIComponent(name)}`
    );
  }

  previewWhatsAppAudience(payload: {
    audienceSource: 'students' | 'inquiries' | 'all_crm' | 'custom_numbers';
    audienceFilters?: Record<string, any>;
    customRecipients?: CustomRecipientPayload[];
    customNumbersText?: string;
  }): Observable<ApiResponse<{ total: number; recipients: AudienceRecipientCandidate[] }>> {
    return this.http.post<ApiResponse<{ total: number; recipients: AudienceRecipientCandidate[] }>>(
      `${this.baseUrl}/admin/whatsapp/audience-preview`,
      payload
    );
  }

  getWhatsAppCampaigns(page = 1, limit = 20): Observable<ApiResponse<WhatsAppCampaignRecord[]>> {
    const params = new HttpParams().set('page', page.toString()).set('limit', limit.toString());
    return this.http.get<ApiResponse<WhatsAppCampaignRecord[]>>(
      `${this.baseUrl}/admin/whatsapp/campaigns`,
      { params }
    );
  }

  createWhatsAppCampaign(payload: {
    name: string;
    description?: string;
    audienceSource: 'students' | 'inquiries' | 'all_crm' | 'custom_numbers';
    audienceFilters?: Record<string, any>;
    customRecipients?: CustomRecipientPayload[];
    customNumbersText?: string;
    messageMode: 'template' | 'text';
    templateName?: string;
    languageCode?: string;
    templateParams?: string[];
    headerImageUrl?: string;
    messageBody?: string;
    launchNow?: boolean;
  }): Observable<ApiResponse<WhatsAppCampaignRecord>> {
    return this.http.post<ApiResponse<WhatsAppCampaignRecord>>(
      `${this.baseUrl}/admin/whatsapp/campaigns`,
      payload
    );
  }

  getWhatsAppCampaignDetails(
    id: string
  ): Observable<
    ApiResponse<{
      campaign: WhatsAppCampaignRecord;
      recipients: WhatsAppCampaignRecipientRecord[];
    }>
  > {
    return this.http.get<
      ApiResponse<{
        campaign: WhatsAppCampaignRecord;
        recipients: WhatsAppCampaignRecipientRecord[];
      }>
    >(`${this.baseUrl}/admin/whatsapp/campaigns/${id}`);
  }

  launchWhatsAppCampaign(
    id: string,
    retryFailed = false
  ): Observable<ApiResponse<WhatsAppCampaignRecord>> {
    return this.http.post<ApiResponse<WhatsAppCampaignRecord>>(
      `${this.baseUrl}/admin/whatsapp/campaigns/${id}/launch`,
      { retryFailed }
    );
  }

  getWhatsAppConversations(search?: string): Observable<ApiResponse<WhatsAppConversationSummary[]>> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    return this.http.get<ApiResponse<WhatsAppConversationSummary[]>>(
      `${this.baseUrl}/admin/whatsapp/conversations`,
      { params }
    );
  }

  getWhatsAppThread(phone: string): Observable<
    ApiResponse<{
      phoneNumber: string;
      contactName: string;
      crmType: 'student' | 'inquiry' | null;
      crmDetail: string | null;
      isAiPaused: boolean;
      messages: WhatsAppMessageRecord[];
    }>
  > {
    return this.http.get<
      ApiResponse<{
        phoneNumber: string;
        contactName: string;
        crmType: 'student' | 'inquiry' | null;
        crmDetail: string | null;
        isAiPaused: boolean;
        messages: WhatsAppMessageRecord[];
      }>
    >(`${this.baseUrl}/admin/whatsapp/conversations/${encodeURIComponent(phone)}/messages`);
  }

  sendWhatsAppReply(
    phone: string,
    payload: {
      mode: 'text' | 'template';
      message?: string;
      templateName?: string;
      languageCode?: string;
      templateParams?: string[];
      headerImageUrl?: string;
      contactName?: string;
    }
  ): Observable<ApiResponse<WhatsAppMessageRecord>> {
    return this.http.post<ApiResponse<WhatsAppMessageRecord>>(
      `${this.baseUrl}/admin/whatsapp/conversations/${encodeURIComponent(phone)}/send`,
      payload
    );
  }

  toggleWhatsAppAiPause(
    phone: string,
    paused: boolean
  ): Observable<ApiResponse<{ paused: boolean; pausedPhones: string[] }>> {
    return this.http.patch<ApiResponse<{ paused: boolean; pausedPhones: string[] }>>(
      `${this.baseUrl}/admin/whatsapp/conversations/${encodeURIComponent(phone)}/ai-pause`,
      { paused }
    );
  }

  getWhatsAppBotConfig(): Observable<ApiResponse<WhatsAppBotConfigRecord>> {
    return this.http.get<ApiResponse<WhatsAppBotConfigRecord>>(
      `${this.baseUrl}/admin/whatsapp/bot-config`
    );
  }

  updateWhatsAppBotConfig(payload: {
    isEnabled?: boolean;
    provider?: 'gemini' | 'openai' | 'rule_based';
    apiKey?: string;
    clearApiKey?: boolean;
    modelName?: string;
    systemPrompt?: string;
    includeCourseCatalog?: boolean;
    fallbackMessage?: string;
    maxContextMessages?: number;
    handoffKeywords?: string[];
    quickReplies?: WaQuickReplyRule[];
  }): Observable<ApiResponse<WhatsAppBotConfigRecord>> {
    return this.http.put<ApiResponse<WhatsAppBotConfigRecord>>(
      `${this.baseUrl}/admin/whatsapp/bot-config`,
      payload
    );
  }

  testWhatsAppBotReply(payload: {
    message: string;
    history?: Array<{ direction: 'inbound' | 'outbound'; body: string }>;
    configOverride?: Record<string, any>;
  }): Observable<
    ApiResponse<{
      reply: string;
      source: string;
      handoffTriggered: boolean;
      error?: string;
    }>
  > {
    return this.http.post<
      ApiResponse<{
        reply: string;
        source: string;
        handoffTriggered: boolean;
        error?: string;
      }>
    >(`${this.baseUrl}/admin/whatsapp/bot-config/test`, payload);
  }
}
