/**
 * The pages « Architecte IA », « Services » and « Travailler ensemble » (AUTH-02 to AUTH-04, DEC-380) and their
 * translations: the links between the pages of the author, the text, then a button to the contact form, whose subject
 * is chosen. The figures are computed (DEC-237, PART-02), and left out while they aren't known.
 */
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ContactSubject, GetNavigationAnswer, Language } from '@mva/shared';
import type { Metadata } from 'next';
import { Fragment } from 'react';
import { readNavigation } from '@/backend/navigation';
import { localNumber, roundedDown } from '@/components/chat/french-number';
import { AuthorHead } from '@/components/static-pages/author-navigation';
import { staticPathOf, type StaticPage } from '@/languages/language-paths';
import { messagesOf } from '@/messages/all';
import { authorMessagesOf } from '@/messages/author';
import type { AuthorSection } from '@/messages/author.fr';
import { contactPath } from '@/navigation/contact-path';
import { alternatesOf, staticPaths } from '@/seo/alternates';
import { JsonLd } from '@/seo/json-ld';
import { openGraphOf } from '@/seo/open-graph';
import { SAME_AS } from '@/seo/profiles';
import { readSettings } from '@/settings/settings';

export type AuthorTextPageName = 'architect' | 'services' | 'partners';

const SUBJECTS: Record<AuthorTextPageName, ContactSubject> = {
  architect: 'hiring',
  services: 'project',
  partners: 'partnership',
};

const LINKEDIN = 'https://www.linkedin.com';

export function isAuthorTextPage(page: StaticPage): page is AuthorTextPageName {
  return Object.hasOwn(SUBJECTS, page);
}

export function authorTextMetadata(language: Language, page: AuthorTextPageName): Metadata {
  const { title, metaDescription: description } = authorMessagesOf(language)[page];
  const path = staticPathOf(language, page);
  return {
    title,
    description,
    alternates: alternatesOf(path, staticPaths(page)),
    // DEC-452: the pages of the author stay out of the search engines; their links are still followed.
    robots: { index: false, follow: true },
    openGraph: openGraphOf(path, { title, description }, undefined, messagesOf(language).site),
  };
}

export async function AuthorTextPage({
  language,
  page,
}: {
  language: Language;
  page: AuthorTextPageName;
}) {
  const text = authorMessagesOf(language)[page];
  const { knowledge } = await readNavigation();
  const figures = knowledge && figuresOf(language, page, knowledge);
  return (
    <Container component="main">
      <Stack spacing={3} sx={{ maxWidth: 620, mx: 'auto', pt: 5 }}>
        <AuthorHead language={language} current={page} title={text.title}>
          <p>{text.intro}</p>
        </AuthorHead>
        {figures && <Typography>{figures}</Typography>}
        {text.sections.map(section => (
          <Section key={section.title} section={section} />
        ))}
        {page === 'architect' && (
          <Link href={LINKEDIN} target="_blank" rel="noopener noreferrer">
            {authorMessagesOf(language).architect.linkedin}
          </Link>
        )}
        <Button
          href={contactPath(language, SUBJECTS[page])}
          variant="contained"
          sx={{ alignSelf: 'center' }}
        >
          {text.button}
        </Button>
      </Stack>
      {page === 'architect' && <JsonLd data={profileData(language)} />}
    </Container>
  );
}

/** The sentence of the figures of a page, rounded down; none for a page without figures. */
function figuresOf(
  language: Language,
  page: AuthorTextPageName,
  knowledge: NonNullable<GetNavigationAnswer['knowledge']>,
): string | null {
  const text = authorMessagesOf(language);
  const { locale } = messagesOf(language).site;
  const written = (value: number): string => localNumber(roundedDown(value), locale);
  if (page === 'architect') {
    const { concepts, relations } = knowledge;
    return text.architect.figures({ concepts: written(concepts), relations: written(relations) });
  }
  return page === 'partners' && knowledge.visits
    ? text.partners.audience(written(knowledge.visits))
    : null;
}

function Section({ section }: { section: AuthorSection }) {
  return (
    <Fragment>
      <Typography variant="h2" sx={{ pt: 2 }}>
        {section.title}
      </Typography>
      {section.paragraphs?.map(paragraph => (
        <Typography key={paragraph}>{paragraph}</Typography>
      ))}
      {section.items && (
        <Typography component="ul" sx={{ m: 0, pl: 3, '& li + li': { mt: 1 } }}>
          {section.items.map(item => (
            <li key={item}>{item}</li>
          ))}
        </Typography>
      )}
    </Fragment>
  );
}

/** AUTH-02: the author as search engines read him: no surname, no address, no telephone. */
function profileData(language: Language): object {
  const { siteUrl } = readSettings();
  const text = authorMessagesOf(language).architect;
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: `${siteUrl}${staticPathOf(language, 'architect')}`,
    mainEntity: {
      '@type': 'Person',
      name: messagesOf(language).site.author,
      jobTitle: text.title,
      description: text.metaDescription,
      sameAs: SAME_AS,
    },
  };
}
