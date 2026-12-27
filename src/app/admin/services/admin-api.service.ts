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
  metadata?: Record<string, any>;
  timestamp: string;
}

export interface UnifiedWhatsAppContact {
  phoneNumber: string;
  name: string;
  sources: Array<'student' | 'inquiry' | 'chat' | 'manual'>;
  crmDetail: string | null;
  tags: string[];
  notes: string | null;
  optedOut: boolean;
  totalMessages: number;
  lastMessageAt: string | null;
}

export interface WhatsAppAutomationRuleRecord {
  id: string;
  eventKey: string;
  title: string;
  description: string;
  isEnabled: boolean;
  templateName?: string | null;
  messageBody: string;
  lastTriggeredAt?: string | null;
  triggerCount: number;
}

export interface WhatsAppFormFieldRecord {
  name: string;
  label: string;
  type: 'text' | 'email' | 'phone' | 'select' | 'textarea';
  required?: boolean;
  options?: string[];
}

export interface WhatsAppFormRecord {
  id: string;
  name: string;
  title: string;
  description: string;
  metaFlowId?: string | null;
  ctaText: string;
  targetType: 'inquiry' | 'registration' | 'custom';
  fields: WhatsAppFormFieldRecord[];
  isPublished: boolean;
  submissionCount: number;
}

export interface WhatsAppFormSubmissionRecord {
  id: string;
  formId?: string | null;
  phoneNumber: string;
  contactName?: string | null;
  payload: Record<string, any>;
  submittedAt: string;
}

export interface WhatsAppReportResponse {
  summary: {
    totalMessages: number;
    inboundCount: number;
    outboundCount: number;
    deliveredCount: number;
    readCount: number;
    failedCount: number;
    aiReplyCount: number;
    deliveryRate: number;
    readRate: number;
  };
  byType: Record<string, number>;
  dailyVolume: Array<{ date: string; inbound: number; outbound: number; failed: number }>;
  topErrors: Array<{ error: string; count: number }>;
  recentCampaigns: WhatsAppCampaignRecord[];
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
    scheduledAt?: string | null;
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

  listWhatsAppContacts(params: { search?: string; filter?: string } = {}): Observable<ApiResponse<UnifiedWhatsAppContact[]>> {
    const query = new URLSearchParams();
    if (params.search?.trim()) query.set('search', params.search.trim());
    if (params.filter && params.filter !== 'all') query.set('filter', params.filter);
    const qs = query.toString();
    return this.http.get<ApiResponse<UnifiedWhatsAppContact[]>>(
      `${this.baseUrl}/admin/whatsapp/contacts${qs ? `?${qs}` : ''}`
    );
  }

  upsertWhatsAppContact(
    phone: string,
    payload: { name?: string | null; tags?: string[]; notes?: string | null; optedOut?: boolean }
  ): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(
      `${this.baseUrl}/admin/whatsapp/contacts/${encodeURIComponent(phone)}`,
      payload
    );
  }

  listWhatsAppAutomations(): Observable<ApiResponse<WhatsAppAutomationRuleRecord[]>> {
    return this.http.get<ApiResponse<WhatsAppAutomationRuleRecord[]>>(
      `${this.baseUrl}/admin/whatsapp/automations`
    );
  }

  updateWhatsAppAutomation(
    eventKey: string,
    payload: { isEnabled?: boolean; templateName?: string | null; messageBody?: string }
  ): Observable<ApiResponse<WhatsAppAutomationRuleRecord>> {
    return this.http.put<ApiResponse<WhatsAppAutomationRuleRecord>>(
      `${this.baseUrl}/admin/whatsapp/automations/${encodeURIComponent(eventKey)}`,
      payload
    );
  }

  listWhatsAppForms(): Observable<ApiResponse<WhatsAppFormRecord[]>> {
    return this.http.get<ApiResponse<WhatsAppFormRecord[]>>(`${this.baseUrl}/admin/whatsapp/forms`);
  }

  createWhatsAppForm(payload: {
    name: string;
    title: string;
    description: string;
    metaFlowId?: string | null;
    ctaText?: string;
    targetType?: 'inquiry' | 'registration' | 'custom';
    fields?: WhatsAppFormFieldRecord[];
  }): Observable<ApiResponse<WhatsAppFormRecord>> {
    return this.http.post<ApiResponse<WhatsAppFormRecord>>(`${this.baseUrl}/admin/whatsapp/forms`, payload);
  }

  updateWhatsAppForm(
    id: string,
    payload: Partial<WhatsAppFormRecord>
  ): Observable<ApiResponse<WhatsAppFormRecord>> {
    return this.http.put<ApiResponse<WhatsAppFormRecord>>(
      `${this.baseUrl}/admin/whatsapp/forms/${encodeURIComponent(id)}`,
      payload
    );
  }

  listWhatsAppFormSubmissions(id: string): Observable<ApiResponse<WhatsAppFormSubmissionRecord[]>> {
    return this.http.get<ApiResponse<WhatsAppFormSubmissionRecord[]>>(
      `${this.baseUrl}/admin/whatsapp/forms/${encodeURIComponent(id)}/submissions`
    );
  }

  getWhatsAppReports(): Observable<ApiResponse<WhatsAppReportResponse>> {
    return this.http.get<ApiResponse<WhatsAppReportResponse>>(`${this.baseUrl}/admin/whatsapp/reports`);
  }

  uploadWhatsAppMedia(payload: {
    fileName: string;
    mimeType: string;
    dataBase64: string;
  }): Observable<
    ApiResponse<{
      mediaId: string;
      mediaUrl: string;
      mediaType: 'image' | 'video' | 'audio' | 'document';
      fileName: string;
      mimeType: string;
      sizeBytes: number;
    }>
  > {
    return this.http.post<
      ApiResponse<{
        mediaId: string;
        mediaUrl: string;
        mediaType: 'image' | 'video' | 'audio' | 'document';
        fileName: string;
        mimeType: string;
        sizeBytes: number;
      }>
    >(`${this.baseUrl}/admin/whatsapp/media/upload`, payload);
  }

  sendWhatsAppReply(
    phone: string,
    payload: {
      mode: 'text' | 'template' | 'media' | 'buttons' | 'list' | 'link_button' | 'location' | 'contact_card' | 'form';
      message?: string;
      templateName?: string;
      languageCode?: string;
      templateParams?: string[];
      headerImageUrl?: string;
      contactName?: string;
      mediaType?: 'image' | 'video' | 'audio' | 'document';
      mediaId?: string;
      mediaUrl?: string;
      fileName?: string;
      headerText?: string;
      footerText?: string;
      buttons?: Array<{ id?: string; title: string }>;
      listButtonText?: string;
      listSectionTitle?: string;
      listRows?: Array<{ id?: string; title: string; description?: string }>;
      linkButtonText?: string;
      linkUrl?: string;
      latitude?: number;
      longitude?: number;
      locationName?: string;
      locationAddress?: string;
      contactCardName?: string;
      contactCardPhone?: string;
      contactCardEmail?: string;
      contactCardOrg?: string;
      formId?: string;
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
