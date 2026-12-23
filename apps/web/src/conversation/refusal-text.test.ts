import { describe, expect, it } from 'vitest';
import { messages } from '@/messages/fr';
import { shouldInviteSignIn, refusalText } from './refusal-text';

function refusal(code: string) {
  return { code, resetAt: null, signedInQuota: null };
}

describe('refusalText (LIST-05, CHAT-22)', () => {
  it('explains each known code, and a generic text otherwise', () => {
    expect(refusalText(refusal('READER_QUOTA_EXCEEDED'), messages.refusals)).toBe(
      messages.refusals.READER_QUOTA_EXCEEDED,
    );
    expect(refusalText(refusal('INTERNAL_ERROR'), messages.refusals)).toBe(messages.refusals.other);
    expect(refusalText(refusal('signIn'), messages.refusals)).toBe(messages.refusals.other);
  });

  it('CONF-08, DEC-160: a refused answer has one fixed text, which names no rule nor risk', () => {
    const text = refusalText(refusal('CONVERSATION_ANSWER_REFUSED'), messages.refusals);
    expect(text).toBe(
      "Cette réponse ne respecte pas les conditions d'utilisation du site. Désolés pour la gêne occasionnée : vous pouvez reformuler votre question.",
    );
    expect(text).not.toMatch(/dangereu|sécurité|planche|vitre|règle/iu);
  });

  it('invites a visitor at their quota to sign in (ACC-08)', () => {
    expect(shouldInviteSignIn(refusal('READER_SIGN_IN_REQUIRED'))).toBe(true);
    expect(shouldInviteSignIn(refusal('READER_QUOTA_EXCEEDED'))).toBe(false);
  });
});
