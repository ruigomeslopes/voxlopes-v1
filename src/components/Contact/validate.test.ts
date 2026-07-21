import {describe, expect, test} from 'vitest';
import {validateContact} from './validate';

const valid = {name: 'Rui', email: 'rui@example.com', message: 'Hello there!'};

describe('validateContact', () => {
  test('accepts valid input', () => {
    expect(validateContact(valid)).toEqual({valid: true});
  });

  test('rejects empty name', () => {
    const r = validateContact({...valid, name: '  '});
    expect(r.valid).toBe(false);
    if (!r.valid) expect(r.errors.name).toBeDefined();
  });

  test('rejects name over 100 chars', () => {
    const r = validateContact({...valid, name: 'a'.repeat(101)});
    expect(r.valid).toBe(false);
    if (!r.valid) expect(r.errors.name).toBeDefined();
  });

  test('rejects invalid email', () => {
    const r = validateContact({...valid, email: 'not-an-email'});
    expect(r.valid).toBe(false);
    if (!r.valid) expect(r.errors.email).toBeDefined();
  });

  test('rejects message under 10 chars', () => {
    const r = validateContact({...valid, message: 'too short'});
    expect(r.valid).toBe(false);
    if (!r.valid) expect(r.errors.message).toBeDefined();
  });

  test('accepts message of exactly 10 chars', () => {
    expect(validateContact({...valid, message: '0123456789'})).toEqual({valid: true});
  });

  test('rejects message over 5000 chars', () => {
    const r = validateContact({...valid, message: 'a'.repeat(5001)});
    expect(r.valid).toBe(false);
    if (!r.valid) expect(r.errors.message).toBeDefined();
  });

  test('reports multiple field errors at once', () => {
    const r = validateContact({name: '', email: 'x', message: 'no'});
    expect(r.valid).toBe(false);
    if (!r.valid) {
      expect(Object.keys(r.errors).sort()).toEqual(['email', 'message', 'name']);
    }
  });
});
