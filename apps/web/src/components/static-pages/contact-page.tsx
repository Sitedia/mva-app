/** The contact page (`/contact`, CONT-01, DEC-380) and its translations: the links of the author, then the form. */
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import type { Language } from '@mva/shared';
import type { Metadata } from 'next';
import { AuthorHead } from '@/components/static-pages/author-navigation';
import { ContactForm } from '@/components/static-pages/contact-form';
import { staticPathOf } from '@/languages/language-paths';
import { messagesOf } from '@/messages/all';
import { authorMessagesOf } from '@/messages/author';
import { alternatesOf, staticPaths } from '@/seo/alternates';
import { openGraphOf } from '@/seo/open-graph';

export function contactMetadata(language: Language): Metadata {
  const { title, metaDescription: description } = authorMessagesOf(language).contact;
  const path = staticPathOf(language, 'contact');
  return {
    title,
    description,
    alternates: alternatesOf(path, staticPaths('contact')),
    // DEC-452: the pages of the author stay out of the search engines; their links are still followed.
    robots: { index: false, follow: true },
    openGraph: openGraphOf(path, { title, description }, undefined, messagesOf(language).site),
  };
}

export function ContactPage({ language }: { language: Language }) {
  const text = authorMessagesOf(language).contact;
  return (
    <Container component="main">
      <Stack spacing={3} sx={{ maxWidth: 620, mx: 'auto', pt: 5 }}>
        <AuthorHead language={language} current="contact" title={text.title}>
          <p>{text.intro}</p>
        </AuthorHead>
        <ContactForm language={language} labels={text} />
      </Stack>
    </Container>
  );
}
