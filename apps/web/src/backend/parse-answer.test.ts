import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { parseAnswer } from './parse-answer';

const tags = z.array(z.string()).default([]);
const item = z.strictObject({ code: z.string(), tags });
const schema = z.strictObject({ items: z.array(item) });

describe('parseAnswer (DEC-379)', () => {
  it('reads an answer of the same version', () => {
    expect(parseAnswer(schema, { items: [{ code: 'a' }] })).toEqual({
      items: [{ code: 'a', tags: [] }],
    });
  });

  it('leaves out the fields that a newer function adds, at any depth', () => {
    const answer = { items: [{ code: 'a', formerCodes: ['b'] }, { code: 'c' }], total: 2 };
    expect(parseAnswer(schema, answer)).toEqual({
      items: [
        { code: 'a', tags: [] },
        { code: 'c', tags: [] },
      ],
    });
    expect(answer.total).toBe(2);
  });

  it('still refuses a missing or wrong field', () => {
    expect(() => parseAnswer(schema, { items: [{ formerCodes: [] }] })).toThrow();
    expect(() => parseAnswer(schema, { items: 'a' })).toThrow();
  });
});
