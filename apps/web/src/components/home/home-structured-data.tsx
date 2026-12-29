/**
 * The structured data of a home page (SEO-06, DEC-282, DEC-357, DEC-364): in French, the site, its page, its publisher,
 * and its author (DEC-436); in another language, the site in that language, of the same publisher and author.
 */
import type { Language } from '@mva/shared';
import author from '../../../brand/author.webp';
import { staticPathOf } from '@/languages/language-paths';
import { homePathOf } from '@/languages/languages';
import { messagesOf } from '@/messages/all';
import { JsonLd } from '@/seo/json-ld';
import { SHARE_IMAGE } from '@/seo/open-graph';
import { SAME_AS } from '@/seo/profiles';
import { readSettings } from '@/settings/settings';

export function HomeStructuredData({ language }: { language: Language }) {
  const { siteUrl } = readSettings();
  const root = siteUrl.replace(/\/$/, '');
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@graph': language === 'fr' ? frenchNodes(root) : [translatedSite(root, language)],
      }}
    />
  );
}

function translatedSite(root: string, language: Language): object {
  const { site } = messagesOf(language);
  return {
    '@type': 'WebSite',
    name: site.name,
    url: `${root}${homePathOf(language)}`,
    inLanguage: site.locale,
    publisher: { '@id': `${root}/#organization` },
    author: { '@id': `${root}/#author` },
  };
}

// The site name of Google Site Names, its address with a trailing slash. The domain is never an alternate name: Google
// takes it as the fallback it may show instead of the name.
function frenchNodes(root: string): object[] {
  const { site } = messagesOf('fr');
  const homeUrl = `${root}/`;
  const websiteId = `${root}/#website`;
  const organizationId = `${root}/#organization`;
  const authorId = `${root}/#author`;
  return [
    {
      '@type': 'WebSite',
      '@id': websiteId,
      name: site.name,
      alternateName: ['Ma Voiture Aménagée - Léo'],
      url: homeUrl,
      inLanguage: site.locale,
      publisher: { '@id': organizationId },
      author: { '@id': authorId },
    },
    {
      '@type': 'WebPage',
      '@id': `${root}/#webpage`,
      url: homeUrl,
      name: site.homeTitle,
      description: site.description,
      inLanguage: site.locale,
      isPartOf: { '@id': websiteId },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: `${root}${SHARE_IMAGE.url}`,
        width: SHARE_IMAGE.width,
        height: SHARE_IMAGE.height,
        caption: SHARE_IMAGE.alt,
      },
    },
    {
      '@type': 'Organization',
      '@id': organizationId,
      name: site.name,
      url: homeUrl,
      sameAs: SAME_AS,
      logo: { '@type': 'ImageObject', url: `${root}/icon/large`, width: 512, height: 512 },
    },
    {
      '@type': 'Person',
      '@id': authorId,
      name: site.author,
      url: `${root}${staticPathOf('fr', 'about')}`,
      image: `${root}${author.src}`,
      sameAs: SAME_AS,
    },
  ];
}
