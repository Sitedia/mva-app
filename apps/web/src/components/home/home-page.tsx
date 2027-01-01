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
      <Stack
        spacing={{ xs: 8, sm: 11 }}
        sx={{ width: '100%', maxWidth: 720, mx: 'auto', pt: { xs: 5, sm: 8 } }}
      >
        <Block name="definition">
          <Box sx={{ pb: 1.5 }}>
            <PageHead title={home.heading}>{site.byline && <p>{site.byline}</p>}</PageHead>
          </Box>
          <Stack spacing={2} sx={panelSx}>
            <Typography sx={{ fontSize: { xs: 16, sm: 16.5 }, lineHeight: 1.7 }}>
              {home.definition.start}
              <strong>{home.definition.term}</strong>
              {home.definition.end}
            </Typography>
            <Typography
              sx={{ fontSize: { xs: 16, sm: 16.5 }, lineHeight: 1.7, color: 'text.secondary' }}
            >
              {home.definition.more}
            </Typography>
          </Stack>
          <SheetButton
            sheets={sheets}
            code={DEFINITION_SHEET}
            label={home.definitionLink}
            outlined
          />
          <Box sx={heroFrameSx}>
            <Image
              src={share}
              alt={site.shareImageAlt}
              sizes="(min-width: 760px) 720px, 100vw"
              priority
              style={{ width: '100%', height: 'auto', display: 'block' }}
            />
          </Box>
        </Block>
        <Block name="auteur" divided>
          <Box sx={portraitFrameSx}>
            <Image
              src={author}
              alt={about.photoAlt}
              width={136}
              height={136}
              style={{ objectFit: 'cover', borderRadius: '50%', display: 'block' }}
            />
          </Box>
          <Heading>{about.title}</Heading>
          <Typography sx={editorialCopySx}>{about.intro}</Typography>
          <Typography sx={editorialCopySx}>{home.author}</Typography>
          <LinkButton href={staticPathOf(language, 'about')} label={home.authorLink} />
        </Block>
        <Block name="kits" divided>
          <Heading>{home.kits.title}</Heading>
          <Typography sx={editorialCopySx}>{home.kits.intro}</Typography>
          <Box component="ul" sx={drawbackListSx}>
            {home.kits.drawbacks.map(({ name, text }) => (
              <Box component="li" key={name} sx={drawbackItemSx}>
                <Typography component="strong" sx={{ fontWeight: 600, color: 'text.primary' }}>
                  {name}
                </Typography>
                <Typography sx={{ color: 'text.secondary', fontSize: 15.5, lineHeight: 1.6 }}>
                  {text}
                </Typography>
              </Box>
            ))}
          </Box>
          <Typography sx={editorialCopySx}>{home.kits.choice}</Typography>
          <SheetButton sheets={sheets} code={KITS_SHEET} label={home.kits.link} />
        </Block>
        <Block name="sections" divided>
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
function Block({
  name,
  divided = false,
  children,
}: {
  name: string;
  divided?: boolean;
  children: ReactNode;
}) {
  return (
    <Stack
      component="section"
      data-mva-section={`accueil-${name}`}
      spacing={3}
      sx={divided ? { pt: { xs: 6, sm: 8 }, borderTop: 1, borderColor: 'divider' } : undefined}
    >
      {children}
    </Stack>
  );
}

function Heading({ children }: { children: string }) {
  return (
    <Typography
      variant="h2"
      sx={{
        textAlign: 'center',
        fontSize: { xs: 26, sm: 32 },
        fontStyle: 'italic',
        textWrap: 'balance',
      }}
    >
      {children}
    </Typography>
  );
}

const heroFrameSx = {
  borderRadius: '20px',
  overflow: 'hidden',
  outline: '1px solid color-mix(in srgb, var(--mui-palette-primary-main) 8%, transparent)',
  outlineOffset: '-1px',
  boxShadow:
    '0 16px 40px -20px color-mix(in srgb, var(--mui-palette-primary-main) 18%, transparent)',
} as const;

const portraitFrameSx = {
  alignSelf: 'center',
  p: '4px',
  borderRadius: '50%',
  bgcolor: 'background.paper',
  border: 1,
  borderColor: 'divider',
  boxShadow:
    '0 10px 26px -14px color-mix(in srgb, var(--mui-palette-primary-main) 22%, transparent)',
} as const;

const editorialCopySx = {
  fontSize: { xs: 16, sm: 17 },
  lineHeight: 1.72,
  color: 'text.primary',
} as const;

const drawbackListSx = {
  m: 0,
  p: 0,
  listStyle: 'none',
  bgcolor: 'background.paper',
  border: 1,
  borderColor: 'divider',
  borderRadius: '16px',
  overflow: 'hidden',
} as const;

const drawbackItemSx = {
  display: 'flex',
  flexDirection: 'column',
  gap: 0.5,
  px: { xs: 2.25, sm: 3 },
  py: 2,
  '& + &': { borderTop: 1, borderColor: 'divider' },
} as const;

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
