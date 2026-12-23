import { describe, expect, it } from 'vitest';
import { messagesOf } from '@/messages/all';
import { LANGUAGES } from '@mva/shared';

const counts = { notions: 12, experiences: 3, testimonies: 7, measures: 0, sources: 9 };

describe('the sentence of the method (METH-01)', () => {
  it('writes the sentence that the author approved', () => {
    expect(messagesOf('fr').method.sentence('sheet', counts)).toBe(
      'Cette fiche est tirée de 12 notions de la base de Cédric, de 3 de ses vécus et de 7 témoignages de voyageurs, appuyés sur 9 sources.',
    );
  });

  it('leaves out what is at 0, and agrees with what stays', () => {
    const none = { ...counts, notions: 1, experiences: 0, testimonies: 0 };
    expect(messagesOf('fr').method.sentence('lesson', none)).toBe(
      "Cette leçon est tirée d'une notion de la base de Cédric, appuyée sur 9 sources.",
    );
    expect(messagesOf('fr').method.sentence('page', { ...none, sources: 0 })).toBe(
      "Cette page est tirée d'une notion de la base de Cédric.",
    );
  });

  it.each(LANGUAGES)('gives every number in %s', language => {
    const sentence = messagesOf(language).method.sentence('sheet', { ...counts, measures: 4 });
    for (const number of ['12', '3', '7', '4', '9']) expect(sentence).toContain(number);
  });

  it('asks Léo about a notion in the words of a question', () => {
    const { askNotion } = messagesOf('fr').method;
    expect(askNotion('La station électrique')).toBe('Que sait la base sur la station électrique ?');
    expect(askNotion("L'aération")).toBe("Que sait la base sur l'aération ?");
    expect(askNotion('Lac de Bethmale')).toBe('Que sait la base sur Lac de Bethmale ?');
  });
});
