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

export function getContactInitials(name?: string | null): string {
  if (!name || name.startsWith('+')) return 'WA';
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
  tokens: { name?: string; course?: string; headerImageOverride?: string } = {}
): RenderedTemplatePreview {
  if (!tpl) {
    return { headerImage: '', headerText: '', bodyText: '', footerText: '', buttons: [] };
  }

  const headerComp = tpl.components?.find((c) => c.type === 'HEADER');
  const bodyComp = tpl.components?.find((c) => c.type === 'BODY');
  const footerComp = tpl.components?.find((c) => c.type === 'FOOTER');
  const buttonsComp = tpl.components?.find((c) => c.type === 'BUTTONS');

  const specs = getTemplateBodyVariableSpecs(tpl);
  let bodyText = bodyComp?.text || '';
  specs.forEach((spec, idx) => {
    const rawParam = params[idx];
    const val = (rawParam || spec.example || spec.label)
      .replace(/\{\{\s*name\s*\}\}/gi, tokens.name || 'Aarav Sharma')
      .replace(/\{\{\s*course\s*\}\}/gi, tokens.course || 'Transportation Design');
    const escapedKey = spec.key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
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
