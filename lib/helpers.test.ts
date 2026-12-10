import { describe, expect, it } from 'vitest';
import { mustFind } from './collections';
import { formText } from './form-data';
import { serializeJsonLd } from './json-ld';

describe('serializeJsonLd', () => {
  it('escapes "<" so a value cannot close the script tag', () => {
    const json = serializeJsonLd({ name: '</script><img src=x onerror=alert(1)>' });
    expect(json).not.toContain('<');
    expect(json).toContain('\\u003c/script>');
    expect(JSON.parse(json)).toEqual({ name: '</script><img src=x onerror=alert(1)>' });
  });
});

describe('formText', () => {
  it('returns trimmed text, and "" for missing fields and files', () => {
    const data = new FormData();
    data.set('name', '  An  ');
    data.set('file', new File(['x'], 'a.txt'));
    expect(formText(data, 'name')).toBe('An');
    expect(formText(data, 'missing')).toBe('');
    expect(formText(data, 'file')).toBe('');
  });
});

describe('mustFind', () => {
  it('returns the match or throws with the label', () => {
    expect(mustFind([1, 2, 3], (n) => n === 2, 'two')).toBe(2);
    expect(() => mustFind([1], (n) => n === 5, 'five')).toThrow('Missing five');
  });
});
