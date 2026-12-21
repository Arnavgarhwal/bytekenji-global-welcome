import { describe, expect, it } from 'vitest';
import { certificateHtml, documentDimensions, internshipValues } from './certificateLayouts';
import { DOC_TYPES } from './config';
describe('internship certificate rules', () => {
 it('defaults to landscape A4 and keeps portrait available', () => {
  expect(documentDimensions(DOC_TYPES.completion_certificate.defaultHtml)).toEqual({ width:1123, height:794, orientation:'landscape' });
  expect(documentDimensions(certificateHtml('portrait'))).toEqual({ width:794, height:1123, orientation:'portrait' });
 });
 it('copies the requested verification fields from the shared record', () => {
  const record = { recipient_name:'Maya Rao', internship_field:'Web Development', branch:'Computer Science', stream_program:'BE', institute:'Example Institute', tenure:'8 weeks', start_date:'2026-12-01', end_date:'2027-01-26' };
  expect(internshipValues(record)).toEqual(record);
  for (const key of ['recipient_name','internship_field','branch','stream_program','institute','tenure']) {
   expect(DOC_TYPES.offer_letter.coreFields.some(f => f.key === key)).toBe(true);
   expect(DOC_TYPES.completion_certificate.coreFields.some(f => f.key === key)).toBe(true);
  }
 });
});
