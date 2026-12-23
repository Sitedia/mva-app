/** The address of the contact page (CONT-02). */
import { describe, expect, it } from 'vitest';
import { contactPath, subjectOf } from './contact-path';

describe('contactPath', () => {
  it('CONT-02: chooses the subject, in the language of the page', () => {
    expect(contactPath('fr', 'hiring')).toBe('/contact?sujet=hiring');
    expect(contactPath('de', 'partnership')).toBe('/de/kontakt?sujet=partnership');
  });

  it('CONT-02: an unknown or absent subject is left to the reader', () => {
    expect(subjectOf('?sujet=trips')).toBe('trips');
    expect(subjectOf('?sujet=unknown')).toBe('');
    expect(subjectOf('')).toBe('');
  });
});
