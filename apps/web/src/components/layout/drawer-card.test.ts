/** DEC-419: a search engine, which opens nothing, reads the content of a closed drawer in the HTML of the server. */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { DrawerCard } from './drawer-card';

vi.mock('next/navigation', () => ({ usePathname: () => '/' }));

describe('a card and its drawer (DEC-419)', () => {
  it('render the content of the closed drawer on the server', () => {
    const html = renderToStaticMarkup(
      createElement(DrawerCard, {
        name: 'lit-1',
        title: 'Deux places',
        closeLabel: 'Fermer',
        card: 'Voir les dimensions',
        children: 'Longueur : 1,75 m',
      }),
    );
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('Longueur : 1,75 m');
  });
});
