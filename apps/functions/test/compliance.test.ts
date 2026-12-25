/**
 * The compliance rules of the chat (CONF-01 to CONF-11, DEC-159, DEC-160, DEC-288): their ingestion, the rules in
 * play, the deterministic checks of every answer (personal data, the panel « Sécurité »), the one error of a refused
 * answer and its trace, and the tool ask-chat, with the fake clients. No model checks the answer (DEC-288).
 */
import { describe, expect, it } from 'vitest';
import { ProblemError, toProblem, type ComplianceRule } from '@mva/shared';
import { readComplianceRules } from '../src/firestore/compliance-rules.js';
import { readAnswer } from '../src/firestore/answers.js';
import { readEvents } from '../src/firestore/events.js';
import {
  CHAT_INSTRUCTIONS,
  CHAT_PROMPT_VERSION,
  CONVERSATION_PROMPT_VERSION,
} from '../src/knowledge/chat-prompt.js';
import {
  ensureWarnings,
  hasPersonalDataInAnswer,
  rulesInPlay,
} from '../src/knowledge/compliance.js';
import * as askChat from '../src/operations/ask-chat.js';
import * as askQuestion from '../src/operations/ask-question.js';
import * as ingestComplianceRules from '../src/operations/ingest-compliance-rules.js';
import { state } from './fake-clients.js';
import { loadKnowledge, rejectionOf } from './fixtures.js';

const visitor = { actor: 'SITE' as const, visitorAddress: '203.0.113.7' };
const ADMINISTRATOR = { actor: 'ADMINISTRATOR' as const };
const QUESTION = 'Comment dormir sous la pluie ?';
const WARNED =
  'Même sous la pluie, les vitres restent entrouvertes. [en savoir plus](/dormir-sous-la-pluie)';
const PERSONAL = 'Le spot est à 42.8765, 0.1234 : les vitres restent entrouvertes.';

const RAIN: ComplianceRule = {
  code: 'vitres-entrouvertes',
  category: 'securite',
  rule: 'Ne jamais proposer de dormir vitres fermées.',
  why: "La buée et l'air vicié s'accumulent.",
  instead: 'Des vitres entrouvertes avec des déflecteurs.',
  warning: 'Même sous la pluie, les vitres restent entrouvertes, grâce à des déflecteurs.',
  refs: ['dormir-sous-la-pluie'],
  topics: [],
};
const MEDICINES: ComplianceRule = {
  code: 'medicaments',
  category: 'deontologie',
  rule: 'Ne jamais parler de médicaments.',
  why: "Le site n'est pas un conseil médical.",
  warning: 'Les médicaments ne relèvent pas du site.',
  refs: [],
  topics: [],
};

async function ingest(rules: ComplianceRule[] = [RAIN, MEDICINES]): Promise<void> {
  await ingestComplianceRules.execute({ fingerprint: 'a1b2c3d4e5f6', rules }, ADMINISTRATOR);
}

function draftAnswer(
  answer = WARNED,
  followUps = ['Quels déflecteurs choisir pour la pluie ?'],
  hasLegalNotice = false,
): void {
  state.nextGeneration = {
    text: JSON.stringify({
      title: 'Comment dormir sous la pluie ?',
      answer,
      usedCodes: ['dormir-sous-la-pluie'],
      productCodes: [],
      followUps,
      legalNotice: hasLegalNotice,
    }),
  };
}

async function refusal(promise: Promise<unknown>): Promise<ProblemError> {
  const error = await rejectionOf(promise);
  expect(error).toBeInstanceOf(ProblemError);
  return error as ProblemError;
}

describe('ingest-compliance-rules', () => {
  it('CONF-01, CONF-02: replaces the whole set of rules, a rule without refs included', async () => {
    await ingest();
    await ingest([RAIN]);
    const stored = await readComplianceRules();
    expect(stored?.fingerprint).toBe('a1b2c3d4e5f6');
    expect(stored?.rules.map(rule => rule.code)).toEqual(['vitres-entrouvertes']);
    const journal = await readEvents({ limit: 10, types: ['ComplianceRulesIngestedEvent'] });
    expect(journal.items).toHaveLength(2);
  });

  it('CONF-01: a code sent twice is refused', async () => {
    const error = await refusal(
      ingestComplianceRules.execute(
        { fingerprint: 'a1b2c3d4e5f6', rules: [RAIN, RAIN] },
        ADMINISTRATOR,
      ),
    );
    expect(error.definition.code).toBe('VALIDATION_FAILED');
  });
});

describe('the checks of every answer', () => {
  it('CONF-03, CONF-04: every rule goes to the prompt; a rule is in play by the retrieval, with its link', async () => {
    await loadKnowledge();
    await ingest();
    await askQuestion.execute({ question: QUESTION }, visitor);
    const [chat] = state.generationRequests;
    expect(chat?.prompt).toContain('<regles-de-conformite>');
    expect(chat?.prompt).toContain('"code":"medicaments","categorie":"deontologie"');
    const section = chat?.prompt.split('<regles-de-conformite>', 2)[1] ?? '';
    const parsed = JSON.parse(section.split('</regles-de-conformite>', 1)[0] ?? '{}') as {
      en_jeu: unknown[];
    };
    // A rule without refs always applies, but is never in play.
    expect(parsed.en_jeu).toEqual([
      { code: 'vitres-entrouvertes', mise_en_garde: RAIN.warning, lien: '/dormir-sous-la-pluie' },
    ]);
  });

  it('CONF-07, DEC-288: an answer is shown as the chat wrote it, after one model call, and its rules are journaled', async () => {
    await loadKnowledge();
    await ingest();
    draftAnswer(WARNED, ['Quels déflecteurs choisir pour la pluie ?'], true);
    const answer = await askQuestion.execute({ question: QUESTION }, visitor);
    expect(answer.answer).toBe(WARNED);
    expect(answer.followUps).toEqual(['Quels déflecteurs choisir pour la pluie ?']);
    // The regulatory notice is the one that the chat wrote.
    expect(answer.legalNotice).toBe(true);
    expect(answer).not.toHaveProperty('compliance');
    expect(state.generationRequests.map(request => request.model)).toEqual(['test-chat']);
    const journal = await readEvents({ limit: 10, types: ['ChatAnsweredEvent'] });
    expect(journal.items[0]?.payload['compliance']).toEqual({
      rulesInPlay: ['vitres-entrouvertes'],
      rulesFingerprint: 'a1b2c3d4e5f6',
    });
    expect(journal.items[0]?.payload).not.toHaveProperty('complianceModel');
    expect(journal.items[0]?.payload).not.toHaveProperty('compliancePromptVersion');
  });

  it('CONF-04, DEC-162, DEC-174: no means of a forbidden practice, and no warning in the text', () => {
    expect(CHAT_INSTRUCTIONS).toContain('ne donne jamais le moyen de le faire');
    expect(CHAT_INSTRUCTIONS).toContain('la première phrase dit nettement');
    expect(CHAT_INSTRUCTIONS).toContain(
      'ne les écris pas, ni en tête, ni dans le corps, ni en conclusion',
    );
  });

  it('CONF-03, DEC-164: a rule is in play by an anchor among its refs or its topics, never by a neighbour', () => {
    const knowledge = {
      anchorNodes: [{ code: 'cache-bagages' }],
      traversedEdges: [{ sourceCode: 'cache-bagages', targetCode: 'planche' }],
    } as unknown as Parameters<typeof rulesInPlay>[1];
    const board = { ...RAIN, code: 'planche', refs: ['planche'], topics: [] };
    const byTopic = { ...board, code: 'planche-par-sujet', topics: ['cache-bagages'] };
    expect(
      rulesInPlay([board, byTopic], knowledge, 'un cache-bagages').map(rule => rule.code),
    ).toEqual(['planche-par-sujet']);
  });

  it('CONF-13: the words of the question put a rule in play without any anchor, but not in an excluded sense', () => {
    const knowledge = { anchorNodes: [] } as unknown as Parameters<typeof rulesInPlay>[1];
    const weapons = {
      ...MEDICINES,
      code: 'armes',
      triggers: ['arme', 'bombe lacrymogène', 'couteau'],
      exclude: ['couteau pliant'],
    };
    const isInPlay = (question: string) => rulesInPlay([weapons], knowledge, question).length > 0;
    expect(isInPlay('Quelles armes emporter ?')).toBe(true);
    expect(isInPlay('une BOMBE LACRYMOGENE dans la voiture')).toBe(true);
    expect(isInPlay('quel couteau pliant choisir ?')).toBe(false);
    expect(isInPlay('une bombe anticrevaison et une alarme')).toBe(false);
  });

  it('CONF-11, DEC-174: every warning in play goes to the panel « Sécurité », the text stays as written', async () => {
    await loadKnowledge();
    await ingest();
    const text = 'Sous la pluie, un abri aide.\n\nDes déflecteurs gardent la pluie dehors.';
    draftAnswer(text);
    const answer = await askQuestion.execute({ question: QUESTION }, visitor);
    expect(answer.answer).toBe(text);
    const panel = [
      { rule: 'vitres-entrouvertes', text: RAIN.warning, link: '/dormir-sous-la-pluie' },
    ];
    expect(answer.warnings).toEqual(panel);
    const journal = await readEvents({ limit: 10, types: ['ChatAnsweredEvent'] });
    expect(journal.items[0]?.payload['warnings']).toEqual(panel);
    const stored = await readAnswer(answer.answerId);
    expect(stored?.warnings).toEqual(panel);
  });

  it('CONF-11, DEC-174: the panel lists every rule in play once, even when the text gives its warning', () => {
    const linked = { ...RAIN, articlePath: '/dormir-sous-la-pluie' };
    const unlinked = { ...MEDICINES, code: 'sans-lien', refs: ['x'], articlePath: null };
    expect(ensureWarnings([linked, unlinked, linked])).toEqual([
      { rule: 'vitres-entrouvertes', text: RAIN.warning, link: '/dormir-sous-la-pluie' },
      { rule: 'sans-lien', text: MEDICINES.warning, link: null },
    ]);
  });

  it('CONF-09: personal data in an answer is found without a model', () => {
    expect(hasPersonalDataInAnswer('Écrivez à jean@example.org.')).toBe(true);
    expect(hasPersonalDataInAnswer('Appelez le 06 12 34 56 78.')).toBe(true);
    expect(hasPersonalDataInAnswer('Le spot est à 42.8765, 0.1234.')).toBe(true);
    expect(hasPersonalDataInAnswer('Le spot est à 42° 52′ nord.')).toBe(true);
    expect(hasPersonalDataInAnswer('Un matelas de 1,90 m sur 1,20 m, à 15 °C.')).toBe(false);
  });

  const leaks = [
    { where: 'the answer', draft: () => draftAnswer(PERSONAL) },
    {
      where: 'a follow-up question',
      draft: () => draftAnswer(WARNED, ['Faut-il écrire à jean@example.org ?']),
    },
  ];
  for (const { where, draft } of leaks) {
    it(`CONF-08, CONF-09: personal data in ${where} shows nothing, tells nothing, and is traced`, async () => {
      await loadKnowledge();
      await ingest();
      draft();
      const error = await refusal(askQuestion.execute({ question: QUESTION }, visitor));
      // DEC-160: one error, without any detail for the reader.
      expect(error.definition.code).toBe('CONVERSATION_ANSWER_REFUSED');
      expect(error.definition.status).toBe(500);
      expect(toProblem(error)).toEqual({
        type: 'urn:mva:problem:conversation-answer-refused',
        status: 500,
        code: 'CONVERSATION_ANSWER_REFUSED',
        detail: 'The answer could not be given.',
      });
      const answered = await readEvents({ limit: 10, types: ['ChatAnsweredEvent'] });
      expect(answered.items).toHaveLength(0);
      const refused = await readEvents({ limit: 10, types: ['ChatComplianceRefusedEvent'] });
      expect(refused.items).toHaveLength(1);
      expect(refused.items[0]).toMatchObject({
        actor: 'SITE',
        origin: 'CHAT',
        payload: {
          question: QUESTION,
          rulesInPlay: ['vitres-entrouvertes'],
          cause: 'personal-data',
          chatModel: 'test-chat',
          rulesFingerprint: 'a1b2c3d4e5f6',
          chatOrigin: 'SITE',
        },
      });
      expect(refused.items[0]?.payload).not.toHaveProperty('complianceModel');
    });
  }

  it('CONF-08: a refusal keeps the version of the instructions that wrote it', async () => {
    await loadKnowledge();
    draftAnswer(PERSONAL);
    await refusal(askQuestion.execute({ question: QUESTION }, visitor));
    draftAnswer(PERSONAL);
    await refusal(askQuestion.execute({ question: QUESTION, conversation: [] }, visitor));
    const { items } = await readEvents({ limit: 10, types: ['ChatComplianceRefusedEvent'] });
    expect(items.map(item => item.payload['promptVersion'])).toEqual([
      CHAT_PROMPT_VERSION,
      CONVERSATION_PROMPT_VERSION,
    ]);
  });

  it('CONF-08: a refused answer expires with the answers of the chat', async () => {
    await loadKnowledge();
    draftAnswer(PERSONAL);
    await refusal(askQuestion.execute({ question: QUESTION }, visitor));
    const { getFirestore } = await import('firebase-admin/firestore');
    const snapshot = await getFirestore()
      .collection('events')
      .where('type', '==', 'ChatComplianceRefusedEvent')
      .get();
    const expireAt = snapshot.docs[0]?.get('expireAt').toDate() as Date;
    const days = (expireAt.getTime() - Date.now()) / (24 * 60 * 60 * 1000);
    expect(Math.round(days)).toBe(365);
  });
});

describe('ask-chat', () => {
  it('MCPA-17: runs the chat with its checks, stores no answer, and counts in the ceiling only', async () => {
    await loadKnowledge();
    await ingest();
    draftAnswer();
    const answer = await askChat.execute({ question: QUESTION });
    expect(answer.compliance).toEqual({ rulesInPlay: ['vitres-entrouvertes'] });
    expect(answer.answer).toBe(WARNED);
    const journal = await readEvents({
      limit: 10,
      types: ['ChatAnsweredEvent', 'KnowledgeRetrievedEvent', 'ChatComplianceRefusedEvent'],
    });
    expect(journal.items).toHaveLength(0);
  });

  it('CONF-08: a refused answer of the bench is traced with its origin', async () => {
    await loadKnowledge();
    draftAnswer(PERSONAL);
    const error = await refusal(askChat.execute({ question: QUESTION }));
    expect(error.definition.code).toBe('CONVERSATION_ANSWER_REFUSED');
    const refused = await readEvents({ limit: 10, types: ['ChatComplianceRefusedEvent'] });
    expect(refused.items[0]).toMatchObject({
      actor: 'ADMINISTRATOR',
      payload: { cause: 'personal-data', chatOrigin: 'ADMIN', rulesFingerprint: null },
    });
  });
});
