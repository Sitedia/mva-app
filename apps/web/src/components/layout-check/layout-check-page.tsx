/**
 * The page « Vérifier mon aménagement » (CHECK-01, DEC-418): a few questions on the car of the reader, one at a time,
 * then what is to correct, what is to check, and what is already well done. The server renders its first screen and
 * finds the pages of the points that are published; everything else happens in the browser, and no answer leaves it (CHECK-05).
 */
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import type { Language } from '@mva/shared';
import type { Metadata } from 'next';
import { PageHead } from '@/components/layout/page-head';
import { staticPathOf } from '@/languages/language-paths';
import { pagePathsOf } from '@/layout-check/page-paths';
import { messagesOf } from '@/messages/all';
import { layoutCheckMessagesOf } from '@/messages/layout-check';
import { alternatesOf, staticPaths } from '@/seo/alternates';
import { openGraphOf, twitterOf } from '@/seo/open-graph';
import { LayoutCheck } from './layout-check';

export function layoutCheckMetadata(language: Language): Metadata {
  const { metaTitle: title, description } = layoutCheckMessagesOf(language);
  const path = staticPathOf(language, 'layoutCheck');
  const { site } = messagesOf(language);
  return {
    title,
    description,
    alternates: alternatesOf(path, staticPaths('layoutCheck')),
    openGraph: openGraphOf(path, { title, description }, undefined, site),
    twitter: twitterOf({ title, description }, site),
  };
}

export async function LayoutCheckPage({ language }: { language: Language }) {
  return (
    <Container component="main" sx={{ pt: 5 }}>
      <Stack spacing={5} sx={{ maxWidth: 620, mx: 'auto' }}>
        <PageHead title={layoutCheckMessagesOf(language).title} />
        <LayoutCheck pagePaths={await pagePathsOf(language)} />
      </Stack>
    </Container>
  );
}
