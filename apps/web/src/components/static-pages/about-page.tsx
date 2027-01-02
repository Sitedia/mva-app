/**
 * The page « Qui suis-je ? » (`/qui-suis-je`, SECT-03, DEC-190; once `/a-propos`), and its translations (DEC-299): a
 * personal blog, the author's choices stated as choices, ending on the way to contact him (DEC-334) and to follow the site (DEC-356), with the JSON-LD
 * `AboutPage` and its `Person`. DEC-362: it says what the site is made of, with the size of its knowledge, and what the AI does.
 */
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { Language } from '@mva/shared';
import type { Metadata } from 'next';
import Image from 'next/image';
import author from '../../../brand/author-portrait.webp';
import { readNavigation } from '@/backend/navigation';
import { localNumber, roundedDown } from '@/components/chat/french-number';
import { SocialLinks } from '@/components/layout/social-links';
import { AuthorHead } from '@/components/static-pages/author-navigation';
import { staticPathOf } from '@/languages/language-paths';
import { messagesOf } from '@/messages/all';
import { alternatesOf, staticPaths } from '@/seo/alternates';
import { JsonLd } from '@/seo/json-ld';
import { openGraphOf } from '@/seo/open-graph';
import { SAME_AS } from '@/seo/profiles';
import { readSettings } from '@/settings/settings';

export function aboutMetadata(language: Language): Metadata {
  const messages = messagesOf(language);
  const text = messages.about;
  const path = staticPathOf(language, 'about');
  return {
    title: text.title,
    description: text.metaDescription,
    alternates: alternatesOf(path, staticPaths('about')),
    // DEC-452: the pages of the author stay out of the search engines; their links are still followed.
    robots: { index: false, follow: true },
    openGraph: openGraphOf(
      path,
      { title: text.title, description: text.metaDescription },
      undefined,
      messages.site,
    ),
  };
}

export async function AboutPage({ language }: { language: Language }) {
  const messages = messagesOf(language);
  const text = messages.about;
  const { siteUrl } = readSettings();
  const { knowledge } = await readNavigation();
  const size = knowledge && {
    concepts: localNumber(roundedDown(knowledge.concepts), messages.site.locale),
    testimonies: localNumber(roundedDown(knowledge.testimonies), messages.site.locale),
  };
  return (
    <Container component="main" className="has-own-profiles">
      <Stack spacing={3} sx={{ maxWidth: 620, mx: 'auto', pt: 5 }}>
        <AuthorHead language={language} current="about">
          <Image
            src={author}
            alt={text.photoAlt}
            width={160}
            height={160}
            priority
            style={{ objectFit: 'cover', borderRadius: '50%', margin: '0 auto' }}
          />
          <p>{text.intro}</p>
        </AuthorHead>
        <Heading>{text.blogTitle}</Heading>
        <Typography>{text.blogText}</Typography>
        <Heading>{text.philosophyTitle}</Heading>
        <Typography>{text.philosophyText}</Typography>
        <Typography>
          {text.choiceTitle} {text.choiceText}
        </Typography>
        <Heading>{text.siteTitle}</Heading>
        <Typography>{text.site.practiceIntro}</Typography>
        <List items={text.site.practice} />
        <Typography>{text.site.knowledge(size)}</Typography>
        <Typography>{text.site.aiIntro}</Typography>
        <List items={text.site.ai} />
        <Typography>{text.site.review}</Typography>
        <Heading>{text.contactTitle}</Heading>
        <Typography>{text.contactText}</Typography>
        <Button
          href={staticPathOf(language, 'contact')}
          variant="contained"
          sx={{ alignSelf: 'center' }}
        >
          {text.contactTitle}
        </Button>
        <Typography>{text.followText}</Typography>
        <SocialLinks label={messages.footer.followLabel} />
      </Stack>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'AboutPage',
          url: `${siteUrl}${staticPathOf(language, 'about')}`,
          mainEntity: {
            '@type': 'Person',
            name: messages.site.author,
            sameAs: SAME_AS,
          },
        }}
      />
    </Container>
  );
}

/** A list of the text (DEC-362), in the type of the paragraphs. */
function List({ items }: { items: readonly string[] }) {
  return (
    <Typography component="ul" sx={{ m: 0, pl: 3 }}>
      {items.map(item => (
        <li key={item}>{item}</li>
      ))}
    </Typography>
  );
}

/** A title of the text, a little apart from the paragraph above it. */
function Heading({ children }: { children: string }) {
  return (
    <Typography variant="h2" sx={{ pt: 2 }}>
      {children}
    </Typography>
  );
}
