/**
 * ANN-04 to ANN-06, DEC-321: the banners in the HTML of the server, their text reduced to its bold and its italic, the
 * button hidden on its page, and no banner on a legal page.
 */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { AnnouncementBanners, type ShownAnnouncement } from './announcement-banner';
import { AnnouncementText } from './announcement-text';

const navigation = vi.hoisted(() => ({ path: '/' }));
vi.mock('next/navigation', () => ({ usePathname: () => navigation.path }));

const DANGER: ShownAnnouncement = {
  code: 'danger-planches-et-caissons',
  end: '2029-12-31',
  level: 'warning',
  title: 'Danger',
  action: { label: 'En savoir plus', path: '/caissons-amenagement#un-bloc-lourd' },
  text: createElement(AnnouncementText, {
    text: 'Préférez des aménagements **semi-rigides**.',
  }),
};
const NEWS: ShownAnnouncement = {
  code: 'nouvelle-fiche',
  end: '2026-12-31',
  level: 'info',
  title: null,
  action: null,
  text: createElement(AnnouncementText, { text: 'Une *nouvelle* fiche.' }),
};

function html(path: string): string {
  navigation.path = path;
  // The styles of Emotion, inlined by the server rendering, aren't the structure.
  return renderToStaticMarkup(
    createElement(AnnouncementBanners, { items: [DANGER, NEWS] }),
  ).replaceAll(/<style[^>]*>.*?<\/style>/g, '');
}

describe('AnnouncementBanners (ANN-04 to ANN-06)', () => {
  it('renders every banner on the server, out of the snippets, in its order and with its role', () => {
    const page = html('/');
    expect(page).toContain('data-nosnippet=""');
    expect(page).toContain('data-mva-section="announcement"');
    expect(page.indexOf('Danger')).toBeLessThan(page.indexOf('Une <em>nouvelle</em> fiche.'));
    expect(page).toContain('role="alert"');
    expect(page).toContain('role="status"');
    expect(page).toContain('Préférez des aménagements <strong>semi-rigides</strong>.');
    expect(page).toContain('href="/caissons-amenagement#un-bloc-lourd"');
    expect(page).toContain('aria-label="Fermer l&#x27;annonce"');
  });

  it('hides the button on the page it leads to', () => {
    const page = html('/caissons-amenagement');
    expect(page).toContain('semi-rigides');
    expect(page).not.toContain('En savoir plus');
  });

  it('shows no banner on a legal page nor the account', () => {
    expect(html('/confidentialite')).toBe('');
    expect(html('/compte/reponses')).toBe('');
  });

  it('keeps only the bold and the italic of the text: no link, no HTML, no block', () => {
    const text = renderToStaticMarkup(
      createElement(AnnouncementText, {
        text: '# Titre [un lien](https://example.com) <b>gras</b> et **vrai gras**',
      }),
    );
    expect(text).toBe('Titre un lien gras et <strong>vrai gras</strong>');
  });
});
