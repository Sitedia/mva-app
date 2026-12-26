/**
 * `/vehicules` (DEC-282, SEO-05): the hub page of all published vehicle model guides (`contentType === 'vehicle'`),
 * so that every vehicle sheet receives internal links from the header and footer instead of being discoverable through
 * `sitemap.xml` alone. SEO-09 (DEC-353): grouped by brand, a row of chips that filter on a brand (DEC-411), and on each card the
 * length of its bed and its seats. DEC-303: the same page in a full language, `/<language>/vehicles`,
 * listing the translated vehicle sheets.
 */
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import type { Metadata } from 'next';
import type { ArticleItem, ContentLanguage, ForeignLanguage } from '@mva/shared';
import { vehicleFigureList } from '@/articles/vehicle-figures';
import { groupsOfBrand, vehicleGroups, type VehicleGroup } from '@/articles/vehicle-groups';
import { listAllArticles } from '@/backend/articles';
import { listTranslations } from '@/backend/translations';
import { listPhotos } from '@/backend/travels';
import { articleCard } from '@/components/cards/card-items';
import { ListPage } from '@/components/layout/list-page';
import { translationPath } from '@/languages/language-paths';
import { homePathOf } from '@/languages/languages';
import { messagesOf } from '@/messages/all';
import { articlePath, sectionPath } from '@/navigation/paths';
import { alternatesOf, contentPaths } from '@/seo/alternates';
import { breadcrumbList } from '@/seo/breadcrumb-json-ld';
import { openGraphOf, twitterOf } from '@/seo/open-graph';
import { pageTitle } from '@/seo/page-title';
import type { Messages } from '@/messages/fr';
import { readSettings } from '@/settings/settings';
import { LinkBehaviour } from '@/theme/theme';

/** The brand of a filtered list, in its address (`/vehicules?marque=dacia`), the same in every language. */
const BRAND_PARAMETER = 'marque';

type Vehicle = { item: ArticleItem; href: string };

export function vehiclesMetadata(language: ContentLanguage): Metadata {
  const { vehicles: text, site } = messagesOf(language);
  const path = sectionPath(language, 'vehicles');
  return {
    title: pageTitle(text.metaTitle, site),
    description: text.description,
    alternates: alternatesOf(
      path,
      contentPaths(other => sectionPath(other, 'vehicles')),
    ),
    openGraph: openGraphOf(
      path,
      { title: text.metaTitle, description: text.description },
      undefined,
      site,
    ),
    twitter: twitterOf({ title: text.metaTitle, description: text.description }, site),
  };
}

/** The vehicle sheets of the language, by brand (SEO-09): the French guides, or the translated sheets (DEC-303). */
async function vehicleGroupsOf(language: ContentLanguage): Promise<VehicleGroup<Vehicle>[]> {
  const { site, vehicles: text } = messagesOf(language);
  const vehicles = await (language === 'fr' ? frenchVehicles() : translatedVehicles(language));
  return vehicleGroups(vehicles, site.locale, text.otherModels);
}

async function frenchVehicles(): Promise<Vehicle[]> {
  const guides = await listAllArticles('guide');
  return guides
    .filter(item => item.contentType === 'vehicle')
    .map(item => ({ item, href: articlePath(item.code) }));
}

async function translatedVehicles(language: ForeignLanguage): Promise<Vehicle[]> {
  const sheets = await listTranslations(language);
  return sheets
    .filter(item => item.contentType === 'vehicle')
    .map(item => ({ item, href: translationPath(language, item.code) }));
}

export async function VehiclesPage({
  language,
  parameters = {},
}: {
  language: ContentLanguage;
  parameters?: Record<string, string | string[] | undefined>;
}) {
  const { vehicles: text, site } = messagesOf(language);
  const [groups, { items }] = await Promise.all([
    vehicleGroupsOf(language),
    listPhotos(true, language),
  ]);
  const photos = new Map(items.map(photo => [photo.name, photo]));
  const cardOf = ({ item, href }: Vehicle) => {
    const facts = vehicleFigureList(item.vehicle, text, site.locale);
    return {
      ...articleCard(item, { photo: item.photo ? photos.get(item.photo) : undefined, href }),
      ...(facts.length > 0 && { facts }),
    };
  };
  const vehicles = groups.flatMap(group => group.vehicles);
  const shown = groupsOfBrand(groups, parameters[BRAND_PARAMETER]);
  // Until the corpus sends the brands, one list, without a lone heading « Autres modèles ».
  const hasBrands = groups.some(group => group.isBrand);
  const { siteUrl } = readSettings();
  return (
    <ListPage
      measure={{ page: 'list', slug: 'vehicules' }}
      title={text.title}
      intro={<p>{text.intro(vehicles.length)}</p>}
      before={
        <BrandChips
          groups={groups}
          shown={shown}
          path={sectionPath(language, 'vehicles')}
          text={text}
        />
      }
      items={hasBrands ? [] : vehicles.map(vehicle => cardOf(vehicle))}
      sections={
        hasBrands
          ? shown.map(group => ({
              id: group.id,
              title: group.title,
              items: group.vehicles.map(vehicle => cardOf(vehicle)),
            }))
          : []
      }
      empty={text.empty}
      structuredData={structuredData(vehicles, siteUrl, language)}
    />
  );
}

/**
 * SEO-09, DEC-411: « Toutes », then one chip per brand, each the address of the list filtered on it: a link that works
 * without JavaScript, and an entry of the history to which the back button comes back from a sheet. An anchor
 * (`#dacia`) made an entry that Next.js doesn't know: the back button changed the address and left the sheet on screen.
 */
function BrandChips({
  groups,
  shown,
  path,
  text,
}: {
  groups: VehicleGroup<Vehicle>[];
  shown: VehicleGroup<Vehicle>[];
  path: string;
  text: Messages['vehicles'];
}) {
  const brands = groups.filter(group => group.isBrand);
  if (brands.length === 0) return null;
  const isFiltered = shown.length < groups.length;
  const chips = [
    { label: text.allBrands, href: path, isCurrent: !isFiltered },
    ...brands.map(group => ({
      label: group.title,
      href: `${path}?${BRAND_PARAMETER}=${group.id}`,
      isCurrent: isFiltered && shown.includes(group),
    })),
  ];
  return (
    <Stack
      component="nav"
      aria-label={text.brands}
      direction="row"
      useFlexGap
      sx={{ flexWrap: 'wrap', justifyContent: 'center', gap: 1 }}
    >
      {chips.map(({ label, href, isCurrent }) => (
        <Chip
          key={href}
          component={LinkBehaviour}
          href={href}
          scroll={false}
          // The filtered lists have no address of their own for the search engines (their canonical is the whole list).
          rel="nofollow"
          clickable
          label={label}
          {...(isCurrent
            ? { color: 'primary' as const, 'aria-current': 'true' as const }
            : { variant: 'outlined' as const })}
        />
      ))}
    </Stack>
  );
}

function structuredData(vehicles: Vehicle[], siteUrl: string, language: ContentLanguage): object {
  const { vehicles: text, site } = messagesOf(language);
  const path = sectionPath(language, 'vehicles');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: text.metaTitle,
        description: text.description,
        url: `${siteUrl}${path}`,
        inLanguage: site.locale,
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: vehicles.length,
          itemListElement: vehicles.map(({ item, href }, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: item.title,
            url: `${siteUrl}${href}`,
          })),
        },
      },
      breadcrumbList(
        [
          { name: site.name, path: homePathOf(language) },
          { name: text.title, path },
        ],
        siteUrl,
      ),
    ],
  };
}
