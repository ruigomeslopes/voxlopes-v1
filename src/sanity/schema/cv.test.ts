import {describe, expect, test} from 'vitest';
import {cv} from './cv';

const fieldNames = (cv.fields ?? []).map((f) => (f as {name: string}).name);

describe('cv schema', () => {
  test('PRIVACY: exposes no contact fields', () => {
    for (const forbidden of ['email', 'phone', 'telefone', 'address', 'morada']) {
      expect(fieldNames).not.toContain(forbidden);
    }
  });

  test('has every CV category', () => {
    for (const cat of ['experience', 'education', 'certificates', 'skills', 'languages', 'awards', 'volunteering']) {
      expect(fieldNames).toContain(cat);
    }
  });

  test('has a pdfFile field', () => {
    expect(fieldNames).toContain('pdfFile');
  });
});
