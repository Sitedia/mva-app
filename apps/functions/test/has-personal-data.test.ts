/**
 * CHAT-10: the personal data that a question can't hold, and what passes.
 */
import { describe, expect, it } from 'vitest';
import { hasPersonalData } from '../src/readers/has-personal-data.js';

describe('hasPersonalData', () => {
  it.each([
    'Répondez-moi à marc.dupont@example.fr',
    'Mon numéro : 06 12 34 56 78',
    'appelez le +33 6 12 34 56 78',
    "J'habite au 12 rue des Lilas",
    'je suis au 3 bis, allée des Pins',
    'Mon IBAN FR76 3000 6000 0112 3456 7890 189',
    'ma carte 4111 1111 1111 1111',
    'numéro de sécu 1 85 05 78 006 084 36',
    'ma plaque est AB-123-CD',
    'je suis né le 12 mars 1980',
    "Bonjour, je m'appelle Marc Dupont",
    'mon prénom est Julie',
  ])('refuses « %s »', text => {
    expect(hasPersonalData(text)).toBe(true);
  });

  it.each([
    'Je mesure 1,85 m, est-ce que je tiens dans un Berlingo ?',
    "J'habite à Lyon, où dormir près de chez moi ?",
    "J'ai 45 ans et un Duster 3",
    'Une 308 SW pour dormir à deux ?',
    'Faut-il 2 places assises et 3 places de couchage ?',
    'Quelle bouilloire 300 W pour un trajet de 1200 km ?',
    'Peut-on dormir sur une aire de la route 66 ?',
  ])('lets « %s » pass', text => {
    expect(hasPersonalData(text)).toBe(false);
  });

  it('reads a long text written to slow it down at once', () => {
    const start = performance.now();
    expect(hasPersonalData('a'.repeat(50_000))).toBe(false);
    expect(hasPersonalData(`${'a.'.repeat(25_000)}@`)).toBe(false);
    expect(performance.now() - start).toBeLessThan(500);
  });
});
