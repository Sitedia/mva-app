/**
 * The page « Ma liste » (GLIST-02, DEC-330): the gear to take, already filled, in which the reader checks what they
 * have. The server reads the state of the reader in the cookie `ma-liste` and renders the page with it, so that a
 * returning reader finds the list as they left it, without a flash. Out of the index: a sheet of the path already
 * answers that search. From another page, the list opens in a window instead (GLIST-09).
 */
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import type { Language } from '@mva/shared';
import type { Metadata } from 'next';
import { PageHead } from '@/components/layout/page-head';
import { readGearListContent } from '@/gear-list/gear-list-content';
import { staticPathOf } from '@/languages/language-paths';
import { messagesOf } from '@/messages/all';
import { alternatesOf, staticPaths } from '@/seo/alternates';
import { GearList } from './gear-list';

export function gearListMetadata(language: Language): Metadata {
  const text = messagesOf(language).gearList;
  return {
    title: text.title,
    description: text.intro,
    alternates: alternatesOf(staticPathOf(language, 'gearList'), staticPaths('gearList')),
    robots: { index: false, follow: true },
  };
}

export async function GearListPage({ language }: { language: Language }) {
  return (
    <Container component="main" id="ma-liste" sx={{ pt: 5 }}>
      <Stack spacing={3} sx={{ maxWidth: 620, mx: 'auto' }}>
        <PageHead title={messagesOf(language).gearList.title} />
        <GearList content={await readGearListContent(language)} />
      </Stack>
    </Container>
  );
}
