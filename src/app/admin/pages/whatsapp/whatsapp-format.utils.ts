/**
 * Shared formatting and template parsing helpers for WhatsApp Studio components.
 */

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

export function countTemplateVariables(
  components?: Array<{ type: string; text?: string }>
): number {
  const bodyText = components?.find((c) => c.type === 'BODY')?.text || '';
  const matches = bodyText.match(/\{\{\d+\}\}/g) || [];
  return matches.reduce((max, token) => {
    const num = parseInt(token.replace(/\D/g, ''), 10);
    return Number.isFinite(num) ? Math.max(max, num) : max;
  }, 0);
}
