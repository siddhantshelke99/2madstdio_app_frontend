/**
 * Shared formatting and template parsing helpers for WhatsApp Studio components.
 */
import { WhatsAppTemplateRecord } from '../../services/admin-api.service';

export const BUNDLED_TEMPLATE_HEADER_IMAGES: Record<string, string> = {
  nomads_christmas_greetings: '/images/whatsapp/2nomad_crismistmas.png',
  nomads_new_year_greetings: '/images/whatsapp/2nomad_newyear.png',
};

export function formatTemplateTitle(name: string): string {
  return name
    .replace(/^nomads_/, '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function formatTemplateStatusLabel(status: string): string {
  if (status === 'APPROVED') return 'Approved';
  if (status === 'PENDING') return 'In Review';
  if (status === 'REJECTED') return 'Rejected';
  return status;
}

export function sortTemplatesForReply(
  templates: WhatsAppTemplateRecord[]
): WhatsAppTemplateRecord[] {
  const rank = (tpl: WhatsAppTemplateRecord): number => {
    const statusRank = tpl.status === 'APPROVED' ? 0 : tpl.status === 'PENDING' ? 1 : 2;
    const categoryRank = tpl.category === 'UTILITY' ? 0 : 1;
    return statusRank * 10 + categoryRank;
  };
  return [...templates].sort((a, b) => rank(a) - rank(b));
}

export function formatTemplateOptionLabel(tpl: WhatsAppTemplateRecord): string {
  const title = formatTemplateTitle(tpl.name);
  const status = formatTemplateStatusLabel(tpl.status);
  const cat = tpl.category
    ? `${tpl.category.charAt(0).toUpperCase()}${tpl.category.slice(1).toLowerCase()}`
    : '';
  return cat ? `${title} (${status} · ${cat})` : `${title} (${status})`;
}

export const DEFAULT_FALLBACK_GREETING_NAME = 'Dear';

const PLACEHOLDER_NAME_REGEX = /^(?:-|n\/?a|null|undefined|contact|designer|dear)$/i;
const NAME_HEADER_REGEX =
  /^(?:name|full[\s_]*name|contact[\s_]*name|student[\s_]*name|client[\s_]*name|customer[\s_]*name|person|recipient)$/i;
const PHONE_HEADER_REGEX =
  /^(?:number|no|phone|phone[\s_]*no|phone[\s_]*number|mobile|mobile[\s_]*no|mobile[\s_]*number|whatsapp|whatsapp[\s_]*no|whatsapp[\s_]*number|contact[\s_]*no|contact[\s_]*number|tel|telephone)$/i;

export interface ParsedExcelRecipient {
  name: string;
  hasCustomName: boolean;
  phone: string;
}

export interface ExcelAudienceParseResult {
  recipients: ParsedExcelRecipient[];
  totalRows: number;
  namedCount: number;
  fallbackDearCount: number;
  duplicateCount: number;
  invalidCount: number;
}

/**
 * Resolve an uploaded or CRM contact name, falling back to "Dear" when missing.
 */
export function resolveDisplayNameOrDear(rawName?: string | null): {
  name: string;
  hasCustomName: boolean;
} {
  const cleaned = String(rawName ?? '').trim();
  if (!cleaned || PLACEHOLDER_NAME_REGEX.test(cleaned)) {
    return { name: DEFAULT_FALLBACK_GREETING_NAME, hasCustomName: false };
  }
  return { name: cleaned, hasCustomName: true };
}

export function isFallbackGreetingName(rawName?: string | null): boolean {
  return !resolveDisplayNameOrDear(rawName).hasCustomName;
}

/**
 * Normalize raw phone cell text/numbers to digits-only E.164 (defaults 10-digit Indian numbers to 91).
 */
export function normalizeExcelPhoneNumber(rawCell: unknown): string {
  if (rawCell === null || rawCell === undefined) return '';
  let raw = '';
  if (typeof rawCell === 'number' && Number.isFinite(rawCell)) {
    raw = String(Math.trunc(rawCell));
  } else {
    raw = String(rawCell).trim();
  }
  if (!raw || /[a-zA-Z]{3,}/.test(raw)) return '';

  let cleaned = raw.replace(/\D/g, '');
  if (cleaned.length === 11 && cleaned.startsWith('0')) {
    cleaned = `91${cleaned.slice(1)}`;
  } else if (cleaned.length === 10) {
    cleaned = `91${cleaned}`;
  }

  return cleaned.length >= 10 && cleaned.length <= 15 ? cleaned : '';
}

function stringifyExcelCell(cell: unknown): string {
  if (cell === null || cell === undefined) return '';
  if (typeof cell === 'number' && Number.isFinite(cell)) {
    return String(Math.trunc(cell));
  }
  return String(cell).trim();
}

/**
 * Parse 2D Excel/CSV worksheet rows into deduplicated recipients with "Dear" fallback for missing names.
 */
export function parseExcelWorkbookRows(rows: unknown[][]): ExcelAudienceParseResult {
  const nonEmptyRows = rows
    .map((row) => (Array.isArray(row) ? row.map(stringifyExcelCell) : []))
    .filter((row) => row.some((cell) => cell.length > 0));

  if (nonEmptyRows.length === 0) {
    return {
      recipients: [],
      totalRows: 0,
      namedCount: 0,
      fallbackDearCount: 0,
      duplicateCount: 0,
      invalidCount: 0,
    };
  }

  const firstRow = nonEmptyRows[0];
  let nameCol = firstRow.findIndex((cell) => NAME_HEADER_REGEX.test(cell));
  let phoneCol = firstRow.findIndex((cell) => PHONE_HEADER_REGEX.test(cell));
  const hasHeader = nameCol !== -1 || phoneCol !== -1;

  if (hasHeader) {
    if (phoneCol === -1) {
      phoneCol = firstRow.findIndex((_, idx) => idx !== nameCol);
    }
  } else {
    const sampleRows = nonEmptyRows.slice(0, 10);
    const maxCols = sampleRows.reduce((m, r) => Math.max(m, r.length), 0);
    let bestPhoneCol = -1;
    let bestPhoneHits = 0;

    for (let col = 0; col < maxCols; col++) {
      const hits = sampleRows.filter((r) => normalizeExcelPhoneNumber(r[col]).length >= 10).length;
      if (hits > bestPhoneHits) {
        bestPhoneHits = hits;
        bestPhoneCol = col;
      }
    }

    phoneCol = bestPhoneCol !== -1 ? bestPhoneCol : maxCols > 1 ? 1 : 0;
    if (maxCols > 1) {
      nameCol = phoneCol === 0 ? 1 : 0;
    }
  }

  const dataRows = hasHeader ? nonEmptyRows.slice(1) : nonEmptyRows;
  const byPhone = new Map<string, ParsedExcelRecipient>();
  let duplicateCount = 0;
  let invalidCount = 0;

  for (const row of dataRows) {
    const phone = normalizeExcelPhoneNumber(phoneCol >= 0 ? row[phoneCol] : '');
    if (!phone) {
      invalidCount += 1;
      continue;
    }

    const rawName = nameCol >= 0 ? row[nameCol] : '';
    const resolved = resolveDisplayNameOrDear(rawName);
    const existing = byPhone.get(phone);
    if (existing) {
      duplicateCount += 1;
      if (!existing.hasCustomName && resolved.hasCustomName) {
        existing.name = resolved.name;
        existing.hasCustomName = true;
      }
      continue;
    }

    byPhone.set(phone, {
      name: resolved.name,
      hasCustomName: resolved.hasCustomName,
      phone,
    });
  }

  const recipients = Array.from(byPhone.values());
  const namedCount = recipients.filter((r) => r.hasCustomName).length;
  return {
    recipients,
    totalRows: dataRows.length,
    namedCount,
    fallbackDearCount: recipients.length - namedCount,
    duplicateCount,
    invalidCount,
  };
}

/**
 * Parse an uploaded .xlsx, .xls, or .csv file into Name + Number recipients in the browser.
 */
export async function parseExcelAudienceFile(file: File): Promise<ExcelAudienceParseResult> {
  const XLSX = await import('xlsx');
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array', raw: true });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    return parseExcelWorkbookRows([]);
  }
  const sheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    defval: '',
    raw: true,
  });
  return parseExcelWorkbookRows(rows);
}

/**
 * Download a sample Name & Number Excel workbook demonstrating missing-name fallback ("Dear").
 */
export async function downloadSampleExcelTemplate(): Promise<void> {
  const XLSX = await import('xlsx');
  const rows = [
    ['Name', 'Number'],
    ['Aarav Sharma', '+91 98765 43210'],
    ['Rohan Patil', '9823012345'],
    ['', '919123456789'],
  ];
  const sheet = XLSX.utils.aoa_to_sheet(rows);
  sheet['!cols'] = [{ wch: 24 }, { wch: 20 }];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, 'Recipients');
  XLSX.writeFile(workbook, '2nomads-broadcast-sample.xlsx');
}

export function getContactInitials(name?: string | null): string {
  if (!name || name.startsWith('+')) return 'WA';
  if (isFallbackGreetingName(name)) return 'DR';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export interface TemplateVariableSpec {
  key: string;
  label: string;
  example: string;
  isNamed: boolean;
}

export function getTemplateBodyVariableSpecs(
  tpl?: {
    parameter_format?: string;
    components?: Array<{ type: string; text?: string; example?: Record<string, any> }>;
  } | null
): TemplateVariableSpec[] {
  const bodyComp = tpl?.components?.find((c) => c.type === 'BODY');
  const bodyText = bodyComp?.text || '';
  const tokens = Array.from(bodyText.matchAll(/\{\{([^{}]+)\}\}/g)).map((m) => m[1].trim());
  const hasNonNumeric = tokens.some((t) => !/^\d+$/.test(t));
  const isNamed = tpl?.parameter_format === 'NAMED' || hasNonNumeric;

  if (isNamed) {
    const namedExamples = Array.isArray(bodyComp?.example?.['body_text_named_params'])
      ? bodyComp.example['body_text_named_params']
      : [];
    const seen = new Set<string>();
    const specs: TemplateVariableSpec[] = [];
    for (const token of tokens) {
      if (!token || seen.has(token)) continue;
      seen.add(token);
      const exObj = namedExamples.find((item: any) => item?.param_name === token);
      specs.push({
        key: token,
        label: token.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        example: typeof exObj?.example === 'string' ? exObj.example : '',
        isNamed: true,
      });
    }
    return specs;
  }

  const maxIdx = tokens.reduce((max, token) => {
    const num = parseInt(token, 10);
    return Number.isFinite(num) ? Math.max(max, num) : max;
  }, 0);
  const positionalExamples = Array.isArray(bodyComp?.example?.['body_text']?.[0])
    ? bodyComp.example['body_text'][0]
    : [];

  return Array.from({ length: maxIdx }, (_, i) => ({
    key: String(i + 1),
    label: `Field ${i + 1}`,
    example: typeof positionalExamples[i] === 'string' ? positionalExamples[i] : '',
    isNamed: false,
  }));
}

export function countTemplateVariables(
  components?: Array<{ type: string; text?: string; example?: Record<string, any> }>
): number {
  return getTemplateBodyVariableSpecs(components ? { components } : null).length;
}

export function formatWhatsAppErrorMessage(msg: string): string {
  if (/re-engagement|131047|24\s*hour/i.test(msg)) {
    return 'Outside 24-hour customer care window — send an Approved Template below to message this contact.';
  }
  if (/131049|healthy ecosystem engagement|per-user marketing/i.test(msg)) {
    return 'Paused by WhatsApp (Meta #131049): Meta blocked this Marketing template because this contact reached their per-user Marketing limit right now. Select an Approved Utility template for genuine 1-to-1 updates, or message them once they reply / retry after 24–48 hrs.';
  }
  if (/131026|message undeliverable/i.test(msg)) {
    return 'Undeliverable on WhatsApp (#131026): This number may not be on WhatsApp, or the recipient has not accepted WhatsApp’s latest Terms.';
  }
  if (/132012|parameter format does not match/i.test(msg)) {
    return 'Template parameters or header image do not match the template created in Meta WhatsApp Manager. Check header image URL and dynamic fields, then try again.';
  }
  if (/132001|does not exist in the translation/i.test(msg)) {
    return 'This template translation is not approved or not available in the selected language on Meta yet. Wait for approval or check the template language in Meta WhatsApp Manager.';
  }
  return msg;
}

export function hasTemplateImageHeader(tpl?: WhatsAppTemplateRecord | null): boolean {
  if (!tpl?.components) return false;
  return tpl.components.some((c) => c.type === 'HEADER' && c.format === 'IMAGE');
}

export function getDefaultTemplateHeaderImage(tpl?: WhatsAppTemplateRecord | null): string {
  if (!tpl) return '';
  if (BUNDLED_TEMPLATE_HEADER_IMAGES[tpl.name]) {
    return BUNDLED_TEMPLATE_HEADER_IMAGES[tpl.name];
  }
  const header = tpl.components?.find((c) => c.type === 'HEADER' && c.format === 'IMAGE');
  const handle = header?.example?.['header_handle']?.[0];
  return typeof handle === 'string' && /^https?:\/\//i.test(handle) ? handle : '';
}

export interface RenderedTemplatePreview {
  headerImage: string;
  headerText: string;
  bodyText: string;
  footerText: string;
  buttons: Array<{ type: string; text: string; url?: string }>;
}

export function buildTemplatePreview(
  tpl: WhatsAppTemplateRecord | null | undefined,
  params: string[] = [],
  tokens: { name?: string; hasCustomName?: boolean; course?: string; headerImageOverride?: string } = {}
): RenderedTemplatePreview {
  if (!tpl) {
    return { headerImage: '', headerText: '', bodyText: '', footerText: '', buttons: [] };
  }

  const headerComp = tpl.components?.find((c) => c.type === 'HEADER');
  const bodyComp = tpl.components?.find((c) => c.type === 'BODY');
  const footerComp = tpl.components?.find((c) => c.type === 'FOOTER');
  const buttonsComp = tpl.components?.find((c) => c.type === 'BUTTONS');

  const hasPreviewRecipient = Boolean(tokens.name && tokens.name.trim());
  const isFallbackDear =
    hasPreviewRecipient &&
    (tokens.hasCustomName === false || isFallbackGreetingName(tokens.name));
  const resolvedName = hasPreviewRecipient
    ? isFallbackDear
      ? DEFAULT_FALLBACK_GREETING_NAME
      : tokens.name!.trim()
    : 'Aarav Sharma';

  const specs = getTemplateBodyVariableSpecs(tpl);
  let bodyText = bodyComp?.text || '';
  specs.forEach((spec, idx) => {
    const rawParam = params[idx];
    const usesNameToken = /\{\{\s*name\s*\}\}/i.test(rawParam || '');
    const val = (rawParam || spec.example || spec.label)
      .replace(/\{\{\s*name\s*\}\}/gi, resolvedName)
      .replace(/\{\{\s*course\s*\}\}/gi, tokens.course || 'Transportation Design');
    const escapedKey = spec.key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (isFallbackDear && usesNameToken) {
      bodyText = bodyText.replace(
        new RegExp(`\\bDear\\s+\\{\\{\\s*${escapedKey}\\s*\\}\\}`, 'gi'),
        DEFAULT_FALLBACK_GREETING_NAME
      );
    }
    bodyText = bodyText.replace(new RegExp(`\\{\\{\\s*${escapedKey}\\s*\\}\\}`, 'g'), val);
  });

  const headerImage =
    headerComp?.format === 'IMAGE'
      ? tokens.headerImageOverride?.trim() || getDefaultTemplateHeaderImage(tpl)
      : '';

  return {
    headerImage,
    headerText: headerComp?.format !== 'IMAGE' ? headerComp?.text || '' : '',
    bodyText,
    footerText: footerComp?.text || '',
    buttons: buttonsComp?.buttons || [],
  };
}

/**
 * Splits a dense single-paragraph message body into structured greeting, details, and CTA blocks.
 */
export function formatBodyAsStructuredTemplate(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.includes('\n\n')) return trimmed;

  const greetingMatch = trimmed.match(/^((?:hello|hi|dear|greetings|namaste)[^,!\n]*[,!])\s*(.+)$/i);
  let greeting = '';
  let remainder = trimmed;
  if (greetingMatch) {
    greeting = greetingMatch[1].trim();
    remainder = greetingMatch[2].trim();
  }

  const sentences = remainder
    .split(/(?<=[.!?])\s+(?=[A-Z0-9\u{1F300}-\u{1FAFF}])/u)
    .map((s) => s.trim())
    .filter(Boolean);

  const blocks: string[] = [];
  if (greeting) blocks.push(greeting);

  if (sentences.length <= 1) {
    if (remainder) blocks.push(remainder);
  } else if (sentences.length === 2) {
    blocks.push(sentences[0]);
    blocks.push(sentences[1]);
  } else {
    blocks.push(sentences[0]);
    const middle = sentences.slice(1, -1).map((s) => `• ${s}`).join('\n');
    blocks.push(`📌 *Details:*\n${middle}`);
    blocks.push(sentences[sentences.length - 1]);
  }

  return blocks.join('\n\n');
}
