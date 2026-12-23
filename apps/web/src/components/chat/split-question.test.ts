/**
 * CONV-03: the closing question of a message of the conversation shows after its tiles.
 */
import { describe, expect, it } from 'vitest';
import { splitQuestion } from './split-question';

describe('splitQuestion', () => {
  it('CONV-03: the last paragraph, a question, goes after the tiles', () => {
    expect(
      splitQuestion('Un matelas sur mesure convient.\n\nQuel matelas préférez-vous ?'),
    ).toEqual({
      body: 'Un matelas sur mesure convient.',
      question: 'Quel matelas préférez-vous ?',
    });
  });

  it('CONV-03: a text without a closing question stays whole', () => {
    expect(splitQuestion('Un matelas sur mesure convient.')).toEqual({
      body: 'Un matelas sur mesure convient.',
      question: null,
    });
    expect(splitQuestion('Quel matelas ?\n\nUn matelas sur mesure convient.').question).toBeNull();
  });
});
