/**
 * The home page of a language (HOME-01 to HOME-04, DEC-436), `/` and `/<language>`: what a car camper is, who writes the
 * site, why the author travels without a kit, then the sections of the site. Written in the first person, as « Qui suis-je ? ».
 */
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { Language, PhotoItem } from '@mva/shared';
import type { Metadata } from 'next';
import Image from 'next/image';
import type { ReactNode } from 'react';
import author from '../../../brand/author-portrait.webp';
import share from '../../../brand/share.jpg';
import { listPathSheets, type PathSheet } from '@/articles/path-sheets';
import { listVehicleSheets } from '@/articles/vehicle-sheets';
import { listPhotos, listRoadtrips } from '@/backend/travels';
import { panelSx } from '@/components/articles/prose';
import { photoImage } from '@/components/cards/card-items';
import type { CardItem } from '@/components/cards/content-card';
import { Icon } from '@/components/layout/icon';
import { PageHead } from '@/components/layout/page-head';
import { staticPathOf } from '@/languages/language-paths';
import { frenchCodeOf } from '@/articles/sheets';
import { contentLanguageOf, homePathOf } from '@/languages/languages';
import { messagesOf } from '@/messages/all';
import { sectionPath } from '@/navigation/paths';
import { alternatesOf, homePaths } from '@/seo/alternates';
import { openGraphOf, twitterOf } from '@/seo/open-graph';
import { HomeStructuredData } from './home-structured-data';
import { SectionList } from './section-list';

/** The French codes of the sheets that the home page leads to: what a car camper is, and the storage boxes. */
const DEFINITION_SHEET = 'voiture-amenagee-definition';
const KITS_SHEET = 'caissons-amenagement';

/** The French codes of the sheets whose photo illustrates each section. */
const SECTION_PHOTOS = {
  sheets: 'dormir-dans-sa-voiture',
  vehicles: 'choisir-voiture-pour-dormir',
  layoutCheck: 'installation-matelas',
  roadtrips: 'vie-nomade-en-voiture',
  gear: 'equipement-complet-road-trip',
  documents: 'vivre-dans-sa-voiture',
};

export function homeMetadata(language: Language): Metadata {
  const { site } = messagesOf(language);
  const path = homePathOf(language);
  const page = { title: site.homeTitle, description: site.description };
  return {
    title: { absolute: page.title },
    description: page.description,
    // The French home page gives its canonical address alone: its equivalents are in the sitemap.
    alternates: language === 'fr' ? { canonical: path } : alternatesOf(path, homePaths()),
    openGraph: openGraphOf(path, page, undefined, site),
    twitter: twitterOf(page, site),
  };
}

export async function HomePage({ language }: { language: Language }) {
  const { about, home, site } = messagesOf(language);
  const content = contentLanguageOf(language);
  const [sheets, vehicles, roadtrips, photos] = await Promise.all([
    listPathSheets(language),
    listVehicleSheets(content),
    listRoadtrips(content),
    listPhotos(true, content),
  ]);
  return (
    <Container component="main">
      <Stack spacing={8} sx={{ width: '100%', maxWidth: 676, mx: 'auto', pt: 5 }}>
        <Block name="definition">
          <Box sx={{ pb: 2 }}>
            <PageHead title={home.heading}>{site.byline && <p>{site.byline}</p>}</PageHead>
          </Box>
          <Stack spacing={2} sx={panelSx}>
            <Typography>
              {home.definition.start}
              <strong>{home.definition.term}</strong>
              {home.definition.end}
            </Typography>
            <Typography>{home.definition.more}</Typography>
          </Stack>
          <SheetButton
            sheets={sheets}
            code={DEFINITION_SHEET}
            label={home.definitionLink}
            outlined
          />
          <Image
            src={share}
            alt={site.shareImageAlt}
            sizes="(min-width: 760px) 676px, 100vw"
            priority
            style={{ width: '100%', height: 'auto', borderRadius: 16 }}
          />
        </Block>
        <Block name="auteur">
          <Image
            src={author}
            alt={about.photoAlt}
            width={160}
            height={160}
            style={{ objectFit: 'cover', borderRadius: '50%', alignSelf: 'center' }}
          />
          <Heading>{about.title}</Heading>
          <Typography>{about.intro}</Typography>
          <Typography>{home.author}</Typography>
          <LinkButton href={staticPathOf(language, 'about')} label={home.authorLink} />
        </Block>
        <Block name="kits">
          <Heading>{home.kits.title}</Heading>
          <Typography>{home.kits.intro}</Typography>
          <Typography component="ul" sx={{ m: 0, pl: 3 }}>
            {home.kits.drawbacks.map(({ name, text }) => (
              <li key={name}>
                <strong>{name}</strong>
                {language === 'fr' ? '\u{A0}: ' : ': '}
                {text}
              </li>
            ))}
          </Typography>
          <Typography>{home.kits.choice}</Typography>
          <SheetButton sheets={sheets} code={KITS_SHEET} label={home.kits.link} />
        </Block>
        <Block name="sections">
          <Heading>{home.sections.title}</Heading>
          <SectionList
            items={sectionCards(
              sheets,
              { vehicles: vehicles.length, roadtrips: roadtrips.items.length },
              photos.items,
              language,
            )}
          />
        </Block>
      </Stack>
      <HomeStructuredData language={language} />
    </Container>
  );
}

/** HOME-04: a block of the page, named for the measure of what is read and of the links followed. */
function Block({ name, children }: { name: string; children: ReactNode }) {
  return (
    <Stack component="section" data-mva-section={`accueil-${name}`} spacing={3}>
      {children}
    </Stack>
  );
}

function Heading({ children }: { children: string }) {
  return (
    <Typography variant="h2" sx={{ textAlign: 'center' }}>
      {children}
    </Typography>
  );
}

/** The link to a numbered sheet; none while the language doesn't have it. */
function SheetButton({
  sheets,
  code,
  label,
  outlined,
}: {
  sheets: PathSheet[];
  code: string;
  label: string;
  outlined?: boolean;
}) {
  const sheet = sheets.find(({ item }) => frenchCodeOf(item) === code);
  return sheet && <LinkButton href={sheet.href} label={label} outlined={outlined} />;
}

/** DEC-337: the pale blue of what invites to act; `outlined`, a pale grey line, under a box already in that blue (DEC-440). */
function LinkButton({
  href,
  label,
  outlined = false,
}: {
  href: string;
  label: string;
  outlined?: boolean | undefined;
}) {
  return (
    <Button
      href={href}
      color="inherit"
      variant={outlined ? 'outlined' : 'text'}
      endIcon={<Icon name="next" size={17} />}
      sx={{
        alignSelf: 'center',
        ...(outlined
          ? { '&&': { borderColor: 'divider' } }
          : { bgcolor: 'secondary.light', '&:hover': { bgcolor: 'secondary.light' } }),
      }}
    >
      {label}
    </Button>
  );
}

/** HOME-03: the sections of the site with their size, none when a list could not be read, and a photo of the author. */
function sectionCards(
  sheets: PathSheet[],
  counts: { vehicles: number; roadtrips: number },
  photos: PhotoItem[],
  language: Language,
): CardItem[] {
  const { home, navigation } = messagesOf(language);
  const content = contentLanguageOf(language);
  const imageOf = (code: string) => {
    const name = sheets.find(({ item }) => frenchCodeOf(item) === code)?.item.photo;
    return photoImage(photos.find(photo => photo.name === name));
  };
  return [
    {
      key: 'sheets',
      href: staticPathOf(language, 'sheets'),
      title: sheets.length > 0 ? home.sections.sheetsTitle(sheets.length) : navigation.home,
      description: home.sections.sheets,
      image: imageOf(SECTION_PHOTOS.sheets),
    },
    {
      key: 'vehicles',
      href: sectionPath(content, 'vehicles'),
      title:
        counts.vehicles > 0 ? home.sections.vehiclesTitle(counts.vehicles) : navigation.vehicles,
      description: home.sections.vehicles,
      image: imageOf(SECTION_PHOTOS.vehicles),
    },
    {
      key: 'layoutCheck',
      href: staticPathOf(language, 'layoutCheck'),
      title: navigation.layoutCheck,
      description: home.sections.layoutCheck,
      image: imageOf(SECTION_PHOTOS.layoutCheck),
    },
    {
      key: 'roadtrips',
      href: sectionPath(content, 'roadtrips'),
      title:
        counts.roadtrips > 0 ? home.sections.roadtripsTitle(counts.roadtrips) : navigation.travels,
      description: home.sections.roadtrips,
      image: imageOf(SECTION_PHOTOS.roadtrips),
    },
    {
      key: 'gear',
      href: sectionPath(content, 'gear'),
      title: home.sections.gearTitle,
      description: home.sections.gear,
      image: imageOf(SECTION_PHOTOS.gear),
    },
    {
      key: 'documents',
      href: sectionPath(content, 'knowledge'),
      title: home.sections.documentsTitle,
      description: home.sections.documents,
      image: imageOf(SECTION_PHOTOS.documents),
    },
  ];
}
