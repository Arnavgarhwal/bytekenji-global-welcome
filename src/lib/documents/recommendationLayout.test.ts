import { describe, expect, it } from 'vitest';
import { DOC_TYPES } from './config';
import { RECOMMENDATION_HTML } from './recommendationLayout';
import { extractPlaceholders, fillTemplate } from './templateParser';

describe('supplied recommendation default', () => {
  it('uses the supplied portrait layout without verification codes', () => {
    expect(DOC_TYPES.letter_of_recommendation.defaultHtml).toBe(RECOMMENDATION_HTML);
    expect(DOC_TYPES.letter_of_recommendation.qr).toBe('none');
    const fields = extractPlaceholders(RECOMMENDATION_HTML).map(field => field.key);
    expect(fields).toEqual(expect.arrayContaining(['recipient_name','tenure','projects_tasks','skills_technologies']));
    const html = fillTemplate(RECOMMENDATION_HTML, { recipient_name: 'Maya Rao', projects_tasks: '<script>bad</script>' }, { qrDataUrl:null, verificationUrl:null, verificationCode:null, referenceNo:'BK-LOR-2026-0001' });
    expect(html).toContain('Recommendation for Maya Rao');
    expect(html).toContain('&lt;script&gt;bad&lt;/script&gt;');
    expect(html).not.toContain('{{qr_code}}');
  });
});
