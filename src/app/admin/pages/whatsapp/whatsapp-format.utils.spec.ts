import { describe, expect, it } from 'vitest';
import {
  buildTemplatePreview,
  formatBodyAsStructuredTemplate,
  formatTemplateOptionLabel,
  formatWhatsAppErrorMessage,
  getDefaultTemplateHeaderImage,
  getTemplateBodyVariableSpecs,
  hasTemplateImageHeader,
  parseExcelWorkbookRows,
  sortTemplatesForReply,
} from './whatsapp-format.utils';
import { WhatsAppTemplateRecord } from '../../services/admin-api.service';

describe('whatsapp-format.utils', () => {
  const christmasTemplate: WhatsAppTemplateRecord = {
    id: 'tpl-xmas',
    name: 'nomads_christmas_greetings',
    status: 'APPROVED',
    category: 'MARKETING',
    language: 'en',
    parameter_format: 'POSITIONAL',
    components: [
      { type: 'HEADER', format: 'IMAGE' },
      {
        type: 'BODY',
        text: '🎄 *Merry Christmas, {{1}}!*\n\nWishing you joy at 2NOMADS.',
        example: { body_text: [['Aarav']] },
      },
      { type: 'FOOTER', text: '2NOMADS Studio & Academy · Pune' },
      {
        type: 'BUTTONS',
        buttons: [{ type: 'URL', text: 'Explore 2NOMADS', url: 'https://2nomadstudio.com' }],
      },
    ],
  };

  it('detects image headers and returns bundled seasonal banner paths', () => {
    expect(hasTemplateImageHeader(christmasTemplate)).toBe(true);
    expect(getDefaultTemplateHeaderImage(christmasTemplate)).toBe(
      '/images/whatsapp/2nomad_crismistmas.png'
    );
    expect(
      getDefaultTemplateHeaderImage({
        ...christmasTemplate,
        name: 'nomads_new_year_greetings',
      })
    ).toBe('/images/whatsapp/2nomad_newyear.png');
  });

  it('builds full template preview with image header, variables, footer, and buttons', () => {
    const preview = buildTemplatePreview(christmasTemplate, ['{{name}}'], {
      name: 'Rohan',
    });

    expect(preview.headerImage).toBe('/images/whatsapp/2nomad_crismistmas.png');
    expect(preview.headerText).toBe('');
    expect(preview.bodyText).toContain('Merry Christmas, Rohan!');
    expect(preview.footerText).toBe('2NOMADS Studio & Academy · Pune');
    expect(preview.buttons).toHaveLength(1);
    expect(preview.buttons[0].text).toBe('Explore 2NOMADS');
  });

  it('extracts and previews NAMED variable templates created in Meta WhatsApp Manager', () => {
    const namedTemplate: WhatsAppTemplateRecord = {
      id: 'tpl-named',
      name: 'nomads_workshop_invite',
      status: 'APPROVED',
      category: 'MARKETING',
      language: 'en_US',
      parameter_format: 'NAMED',
      components: [
        { type: 'HEADER', format: 'TEXT', text: '2NOMADS Workshop' },
        {
          type: 'BODY',
          text: 'Hello {{customer_name}}, your pass for {{program_name}} is ready.',
          example: {
            body_text_named_params: [
              { param_name: 'customer_name', example: 'Aarav' },
              { param_name: 'program_name', example: 'Clay Modeling' },
            ],
          },
        },
      ],
    };

    const specs = getTemplateBodyVariableSpecs(namedTemplate);
    expect(specs).toEqual([
      { key: 'customer_name', label: 'Customer Name', example: 'Aarav', isNamed: true },
      { key: 'program_name', label: 'Program Name', example: 'Clay Modeling', isNamed: true },
    ]);

    const preview = buildTemplatePreview(namedTemplate, ['Siddhant', 'Season 01']);
    expect(preview.bodyText).toBe('Hello Siddhant, your pass for Season 01 is ready.');
  });

  it('extracts positional variable examples and formats Meta error codes clearly', () => {
    const specs = getTemplateBodyVariableSpecs(christmasTemplate);
    expect(specs).toEqual([{ key: '1', label: 'Field 1', example: 'Aarav', isNamed: false }]);

    expect(
      formatWhatsAppErrorMessage('(#132012) Parameter format does not match format in the created template')
    ).toContain('header image URL and dynamic fields');
    expect(
      formatWhatsAppErrorMessage('(#132001) Template name does not exist in the translation')
    ).toContain('selected language on Meta');
  });

  it('formats a single-paragraph message into structured greeting and bullet blocks', () => {
    const raw =
      'Hello {{1}}, thank you for contacting 2NOMADS Studio regarding {{2}}. Our leads have reviewed your brief. Ready for a 15-minute scoping call. Please reply with your preferred time slot.';
    const formatted = formatBodyAsStructuredTemplate(raw);

    expect(formatted).toContain('Hello {{1}},\n\n');
    expect(formatted).toContain('📌 *Details:*\n• Our leads have reviewed your brief.');
    expect(formatted).toContain('\n\nPlease reply with your preferred time slot.');
  });

  it('preserves already-structured multi-block text', () => {
    const structured = 'Hello {{1}},\n\nLine 2.\n\n• Bullet A';
    expect(formatBodyAsStructuredTemplate(structured)).toBe(structured);
  });

  it('parses Excel rows with Name & Number headers and assigns Dear when Name is missing', () => {
    const result = parseExcelWorkbookRows([
      ['Name', 'Number'],
      ['Aarav Sharma', '+91 98765 43210'],
      ['', 9823012345],
      ['  N/A ', '09123456789'],
      ['Duplicate Aarav', '9876543210'],
      ['Invalid Row', '123'],
    ]);

    expect(result.totalRows).toBe(5);
    expect(result.recipients).toEqual([
      { name: 'Aarav Sharma', hasCustomName: true, phone: '919876543210' },
      { name: 'Dear', hasCustomName: false, phone: '919823012345' },
      { name: 'Dear', hasCustomName: false, phone: '919123456789' },
    ]);
    expect(result.namedCount).toBe(1);
    expect(result.fallbackDearCount).toBe(2);
    expect(result.duplicateCount).toBe(1);
    expect(result.invalidCount).toBe(1);
  });

  it('parses headerless Excel rows and renders Dear cleanly without Dear Dear', () => {
    const result = parseExcelWorkbookRows([
      ['Rohan Patil', 919811122233],
      ['', '9822233344'],
    ]);

    expect(result.recipients).toEqual([
      { name: 'Rohan Patil', hasCustomName: true, phone: '919811122233' },
      { name: 'Dear', hasCustomName: false, phone: '919822233344' },
    ]);

    const dearTemplate: WhatsAppTemplateRecord = {
      id: 'tpl-dear',
      name: 'nomads_batch_campaign',
      status: 'APPROVED',
      category: 'MARKETING',
      language: 'en',
      parameter_format: 'POSITIONAL',
      components: [{ type: 'BODY', text: 'Dear {{1}}, registrations are now open!' }],
    };

    const previewMissing = buildTemplatePreview(dearTemplate, ['{{name}}'], {
      name: 'Dear',
      hasCustomName: false,
    });
    expect(previewMissing.bodyText).toBe('Dear, registrations are now open!');

    const previewNamed = buildTemplatePreview(dearTemplate, ['{{name}}'], {
      name: 'Rohan Patil',
      hasCustomName: true,
    });
    expect(previewNamed.bodyText).toBe('Dear Rohan Patil, registrations are now open!');
  });

  it('translates Meta 131049 and 131026 delivery errors clearly', () => {
    const ecosystemErr = formatWhatsAppErrorMessage(
      'This message was not delivered to maintain healthy ecosystem engagement.'
    );
    expect(ecosystemErr).toContain('Meta #131049');
    expect(ecosystemErr).toContain('Utility');

    const undeliverableErr = formatWhatsAppErrorMessage('(#131026) Message undeliverable');
    expect(undeliverableErr).toContain('#131026');
  });

  it('sorts Approved Utility templates before Marketing and formats option labels', () => {
    const pendingUtil: WhatsAppTemplateRecord = {
      id: '3',
      name: 'nomads_seat_lock_reminder',
      status: 'PENDING',
      category: 'UTILITY',
      language: 'en',
      components: [],
    };
    const approvedMkt: WhatsAppTemplateRecord = {
      id: '1',
      name: 'nomads_studio_welcome',
      status: 'APPROVED',
      category: 'MARKETING',
      language: 'en',
      components: [],
    };
    const approvedUtil: WhatsAppTemplateRecord = {
      id: '2',
      name: 'nomads_oem_inquiry_reply',
      status: 'APPROVED',
      category: 'UTILITY',
      language: 'en',
      components: [],
    };

    const sorted = sortTemplatesForReply([pendingUtil, approvedMkt, approvedUtil]);
    expect(sorted.map((t) => t.name)).toEqual([
      'nomads_oem_inquiry_reply',
      'nomads_studio_welcome',
      'nomads_seat_lock_reminder',
    ]);
    expect(formatTemplateOptionLabel(approvedUtil)).toBe('Oem Inquiry Reply (Approved · Utility)');
    expect(formatTemplateOptionLabel(approvedMkt)).toBe('Studio Welcome (Approved · Marketing)');
  });
});
