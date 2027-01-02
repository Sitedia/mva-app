/**
 * The fixtures of the tests, extracted from the corpus by fixtures/make-fixtures.py: 12 articles, their nodes, and
 * the community reports that hold them; two lists of products; and the sessions of readers, with the Authentication
 * emulator.
 */
import { readFileSync } from 'node:fs';
import { getAuth } from 'firebase-admin/auth';
import type {
  CommunityReport,
  IngestGraphInput,
  PublishArticlesInput,
  PublishedSelection,
} from '@mva/shared';
import * as createSession from '../src/operations/create-session.js';
import * as ingestCommunities from '../src/operations/ingest-communities.js';
import * as ingestGraph from '../src/operations/ingest-graph.js';
import * as publishArticles from '../src/operations/publish-articles.js';
import * as publishShowrooms from '../src/operations/publish-showrooms.js';

function readFixture(name: string): unknown {
  return JSON.parse(readFileSync(new URL(`fixtures/${name}`, import.meta.url), 'utf8'));
}

export function publication(): PublishArticlesInput {
  return readFixture('articles.json') as PublishArticlesInput;
}

export function nodes(): IngestGraphInput[] {
  return readFixture('nodes.json') as IngestGraphInput[];
}

export function communities(): { communities: CommunityReport[] } {
  return readFixture('communities.json') as { communities: CommunityReport[] };
}

/** SEL-01: a list of the toilets, at Amazon (with its address) or at Decathlon (a page of the site only). */
export function selection(shop: 'Amazon' | 'Decathlon'): PublishedSelection {
  const isAmazon = shop === 'Amazon';
  return {
    code: isAmazon ? 'selection-toilettes-debutant' : 'selection-toilettes-decathlon',
    name: isAmazon ? 'Les toilettes en voiture, pour débuter' : 'Les toilettes chez Decathlon',
    shop,
    url: isAmazon ? 'https://www.amazon.fr/shop/carcamping01/list/ABC?tag=carcamping01-21' : null,
    article: null,
    image: null,
    photo: null,
    useCase: 'aller-aux-toilettes',
    useCaseName: 'Aller aux toilettes',
    variant: 'debutant',
    variantName: 'Pour débuter',
    summary: 'L’essentiel pour aller aux toilettes la nuit, sans sortir de la voiture.',
    category: 'hygiene',
    categoryName: 'Hygiène',
    about: ['toilettes-portables'],
    products: [
      {
        code: isAmazon ? 'toilettes-seches-pliantes' : 'seau-pliant',
        name: isAmazon ? 'Toilettes sèches pliantes' : 'Seau pliant',
        label: null,
        phrase: 'Des toilettes qui se rangent à plat dans le coffre.',
        url: isAmazon ? 'https://link.amazon/B0TOILETTE' : 'https://www.decathlon.fr/p/seau',
        shop,
        sheet: null,
        photo: null,
        isCurrent: false,
      },
    ],
  };
}

/** SEL-01: publishes the two lists of the toilets, with their shops, without a showroom. */
export async function publishSelections(): Promise<void> {
  const shops = [
    { name: 'Amazon', domains: ['amazon.fr', 'link.amazon'], affiliate: true, recommended: true },
    { name: 'Decathlon', domains: ['decathlon.fr'], affiliate: false, recommended: true },
  ];
  await publishShowrooms.execute(
    publishShowrooms.inputSchema.parse({
      shops,
      showrooms: [],
      selections: [selection('Amazon'), selection('Decathlon')],
    }),
    { actor: 'ADMINISTRATOR' },
  );
}

/** Ingests the nodes and the communities, and publishes the articles. */
export async function loadKnowledge(): Promise<void> {
  const administrator = { actor: 'ADMINISTRATOR' as const };
  for (const node of nodes())
    await ingestGraph.execute(ingestGraph.inputSchema.parse(node), administrator);
  await ingestCommunities.execute(
    ingestCommunities.inputSchema.parse(communities()),
    administrator,
  );
  await publishArticles.execute(publishArticles.inputSchema.parse(publication()), administrator);
}

/** The error that a promise rejects with, or undefined when it resolves. */
export async function rejectionOf(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }
  return undefined;
}

export const ADMINISTRATOR_KEY = 'local-administrator-key';

export const READING_KEY = 'local-reading-key';

export const KEY_DIGESTS = {
  administrator: process.env['ADMIN_KEY_DIGEST'] ?? '',
  reading: process.env['READING_KEY_DIGEST'] ?? '',
};

export async function post(
  url: string,
  body: unknown,
  headers: Record<string, string> = {},
): Promise<{ status: number; body: unknown }> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  const text = await response.text();
  return { status: response.status, body: text ? JSON.parse(text) : undefined };
}

const AUTH_HOST = process.env['FIREBASE_AUTH_EMULATOR_HOST'] ?? '';

/** Creates an account and answers its ID token. */
export async function signIn(
  isEmailVerified: boolean,
  domain = 'example.com',
  address?: string,
): Promise<string> {
  const email = address ?? `reader-${crypto.randomUUID()}@${domain}`;
  await getAuth().createUser({
    email,
    password: 'secret-password',
    emailVerified: isEmailVerified,
  });
  const response = await fetch(
    `http://${AUTH_HOST}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake-key`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'secret-password', returnSecureToken: true }),
    },
  );
  const body = (await response.json()) as { idToken: string };
  return body.idToken;
}

/** The caller of a reader signed in with a new account. */
export async function session(isEmailVerified: boolean, address?: string) {
  const { sessionCookie } = await createSession.execute({
    idToken: await signIn(isEmailVerified, 'example.com', address),
  });
  return { actor: 'SITE' as const, readerSession: sessionCookie };
}
