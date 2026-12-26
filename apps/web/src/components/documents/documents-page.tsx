/**
 * The list of the base documentaire (DOC-09, DOC-10, DEC-269), `/savoir` and `/savoir/page/<n>` (`ListPage`): a short
 * introduction, a search field (a plain GET form, which works without JavaScript), then one page of documents, without
 * filters (DEC-334; a kind keeps its own paths, `/savoir/type/<kind>` and `/savoir/type/<kind>/page/<n>`, DEC-287), without image,
 * and the links of the pages. With `?q=`, the results of the search replace them, without pagination, with a link back
 * to the whole base; when nothing is found, the reader is invited to ask Léo. DEC-303: the same pages in a full
 * language, under `/<language>/knowledge`, with the messages and the documents of the language.
 */
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import {
  documentKind,
  type ContentLanguage,
  type DocumentKind,
  type ListDocumentsAnswer,
} from '@mva/shared';
import { queryOf } from '@/articles/list-query';
import { readCaller } from '@/backend/caller';
import { listDocuments, searchDocuments } from '@/backend/documents';
import { readSheetSlugs } from '@/backend/translations';
import { ListPage } from '@/components/layout/list-page';
import { refusalText, shouldInviteSignIn } from '@/conversation/refusal-text';
import { staticPathOf } from '@/languages/language-paths';
import { messagesOf } from '@/messages/all';
import { PATHS, documentsPagePath, sectionPath } from '@/navigation/paths';
import { alternatesOf, contentPaths } from '@/seo/alternates';
import { openGraphOf, twitterOf } from '@/seo/open-graph';
import { pageTitle } from '@/seo/page-title';
import { readSettings } from '@/settings/settings';
import { documentCard, resultCard } from './document-cards';
import { SearchForm } from './search-form';

/** DOC-09: `/savoir` and its pages, of every kind or of one (DEC-287): one page of the documents and its links. */
export function DocumentsPage({
  list,
  kind,
  language = 'fr',
}: {
  list: ListDocumentsAnswer;
  kind?: DocumentKind | undefined;
  language?: ContentLanguage;
}) {
  const text = messagesOf(language).documents;
  return (
    <ListPage
      measure={{ page: 'list', slug: 'savoir' }}
      title={kind === 'etude' ? text.studies : text.title}
      intro={<p>{kind ? text.kindDescription(kind, 1) : text.description}</p>}
      {...(kind !== 'etude' && {
        before: <SearchForm action={sectionPath(language, 'knowledge')} />,
      })}
      items={list.items.map(item => documentCard(item, language))}
      empty={text.empty}
      pagination={{
        page: list.page,
        lastPage: list.pageCount,
        path: documentsPagePath(1, kind, language),
        byPath: true,
      }}
      structuredData={structuredData(list.page, language, kind)}
    />
  );
}

/** DOC-10, DEC-287: the number of a page of the list, or null when its segment isn't a whole number from 1 to 1000. */
export function pageOfSegment(segment: string): number | null {
  const page = Number(segment);
  return /^[1-9]\d{0,3}$/.test(segment) && page <= 1000 ? page : null;
}

type ListChoice = { page: number; kind?: DocumentKind };

/**
 * The page and the kind that the segments of an address name: none for `/savoir`, a page for `/savoir/page/<n>`, a kind
 * for `/savoir/type/<kind>`, both for the last; null when a segment is unknown.
 */
function choiceOf(pageSegment?: string, kindSegment?: string): ListChoice | null {
  const kind = kindSegment === undefined ? undefined : documentKind.safeParse(kindSegment);
  if (kind && !kind.success) return null;
  const page = pageSegment === undefined ? 1 : pageOfSegment(pageSegment);
  return page ? { page, ...(kind && { kind: kind.data }) } : null;
}

/** The segments of the address of a list, and its query: what `/savoir`, its pages, and its kinds have in common. */
export type DocumentsRoute = {
  language: ContentLanguage;
  page?: string | undefined;
  kind?: string | undefined;
  parameters?: Record<string, string | string[] | undefined>;
};

/** DOC-10, SEO-03, DEC-287: the metadata of a page of the list, of every kind or of one, canonical to itself. */
export function documentsListMetadata(
  page: number,
  kind?: DocumentKind,
  language: ContentLanguage = 'fr',
): Metadata {
  const title = titleOf(page, language, kind);
  const description = descriptionOf(page, language, kind);
  const path = documentsPagePath(page, kind, language);
  const { site } = messagesOf(language);
  return {
    title: pageTitle(title, site),
    // SEO-03, DEC-271: each page of the list its own description.
    description,
    // DEC-303: the same page in each language of the whole site.
    alternates: alternatesOf(
      path,
      contentPaths(other => documentsPagePath(page, kind, other)),
    ),
    openGraph: openGraphOf(path, { title, description }, undefined, site),
    twitter: twitterOf({ title, description }, site),
  };
}

/**
 * The metadata of `/savoir`, `/savoir/page/<n>`, `/savoir/type/<kind>`, and `/savoir/type/<kind>/page/<n>`; a page past
 * the last or a segment that names nothing carries noindex without a canonical (PAGE-01, DEC-282), and `?q=` on
 * `/savoir`, its search, noindex too, canonical to the list (SEO-03).
 */
export async function documentsRouteMetadata(route: DocumentsRoute): Promise<Metadata> {
  const choice = choiceOf(route.page, route.kind);
  if (!choice) return { robots: { index: false } };
  if (choice.page > 1) {
    const list = await listDocuments(choice.page, choice.kind, route.language);
    if (list.items.length === 0) return { robots: { index: false } };
  }
  const metadata = documentsListMetadata(choice.page, choice.kind, route.language);
  const isSearching = !route.page && !route.kind && queryOf(route.parameters?.['q']) !== '';
  return isSearching ? { ...metadata, robots: { index: false, follow: true } } : metadata;
}

/** DOC-09, DOC-10: the page of an address of the list, 404 for a segment that names nothing or a page past the last. */
export async function DocumentsRoutePage(route: DocumentsRoute) {
  const choice = choiceOf(route.page, route.kind);
  if (!choice) notFound();
  // `/savoir/page/1` is the list itself.
  if (route.page !== undefined && choice.page === 1) {
    permanentRedirect(documentsPagePath(1, choice.kind, route.language));
  }
  const query = route.page || route.kind ? '' : queryOf(route.parameters?.['q']);
  if (query) return <DocumentsSearchPage query={query} language={route.language} />;
  const list = await listDocuments(choice.page, choice.kind, route.language);
  if (choice.page > 1 && list.items.length === 0) notFound();
  return <DocumentsPage list={list} kind={choice.kind} language={route.language} />;
}

function titleOf(page: number, language: ContentLanguage, kind?: DocumentKind): string {
  const text = messagesOf(language).documents;
  if (kind) return text.kindTitle(kind, page);
  return page > 1 ? text.pageTitle(page) : text.metaTitle;
}

function descriptionOf(page: number, language: ContentLanguage, kind?: DocumentKind): string {
  const text = messagesOf(language).documents;
  if (kind) return text.kindDescription(kind, page);
  return page > 1 ? text.pageDescription(page) : text.description;
}

/** DOC-09: `/savoir?q=`: the results of the search instead of the cards, without pagination. */
async function DocumentsSearchPage({
  query,
  language,
}: {
  query: string;
  language: ContentLanguage;
}) {
  const messages = messagesOf(language);
  const text = messages.documents;
  const list = sectionPath(language, 'knowledge');
  const caller = await readCaller();
  const [outcome, slugs] = await Promise.all([
    searchDocuments(query, caller, language),
    readSheetSlugs(language),
  ]);
  const common = {
    measure: { page: 'list', slug: 'savoir' },
    title: text.title,
    intro: <p>{text.description}</p>,
    after: (
      <Stack sx={{ alignItems: 'center' }}>
        <Link href={list}>{text.all}</Link>
      </Stack>
    ),
  };
  if (!outcome.ok) {
    const signIn = `${PATHS.signIn}?retour=${encodeURIComponent(`${list}?q=${query}`)}`;
    return (
      <ListPage
        {...common}
        before={<SearchForm action={list} query={query} />}
        items={[]}
        empty={
          <Alert severity="warning" role="alert" sx={{ textAlign: 'left' }}>
            <Stack spacing={1.5}>
              <span>{refusalText(outcome.refusal, messages.refusals)}</span>
              {shouldInviteSignIn(outcome.refusal) && (
                <Button variant="contained" href={signIn} sx={{ alignSelf: 'flex-start' }}>
                  {messages.refusals.signIn}
                </Button>
              )}
            </Stack>
          </Alert>
        }
      />
    );
  }
  const { items } = outcome.value;
  return (
    <ListPage
      {...common}
      before={
        <Stack spacing={2}>
          <SearchForm action={list} query={query} />
          <Typography role="status" sx={{ textAlign: 'center', color: 'text.secondary' }}>
            {text.resultsTitle(query)} · {text.count(items.length)}
          </Typography>
          {items.length === 0 && <AskLeo language={language} />}
        </Stack>
      }
      items={items.map(item => resultCard(item, language, slugs))}
      empty={null}
    />
  );
}

/** DOC-09: when the search finds nothing, the way to the conversation with Léo. */
function AskLeo({ language }: { language: ContentLanguage }) {
  const messages = messagesOf(language);
  return (
    <Stack spacing={3} sx={{ alignItems: 'center' }} data-mva-section="question">
      <Typography sx={{ textAlign: 'center' }}>{messages.documents.noResult}</Typography>
      <Button variant="contained" href={staticPathOf(language, 'chat')}>
        {messages.leo.launch}
      </Button>
    </Stack>
  );
}

/** SEO-02: a `CollectionPage` of the base de connaissances, at the address of its page (DEC-271, DEC-287). */
function structuredData(page: number, language: ContentLanguage, kind?: DocumentKind): object {
  const { siteUrl } = readSettings();
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: titleOf(page, language, kind),
    description: descriptionOf(page, language, kind),
    url: `${siteUrl}${documentsPagePath(page, kind, language)}`,
    inLanguage: messagesOf(language).site.locale,
  };
}
