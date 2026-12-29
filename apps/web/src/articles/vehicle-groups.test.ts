/** SEO-09 (DEC-353): the vehicle sheets of `/vehicules` grouped by brand. */
import type { ArticleItem } from '@mva/shared';
import { describe, expect, it } from 'vitest';
import { groupsOfBrand, vehicleGroups } from './vehicle-groups';

function vehicle(title: string, brand: string | null) {
  const item = { title, vehicle: brand === null ? null : { brand } } as ArticleItem;
  return { item, href: `/${title}` };
}

describe('vehicleGroups', () => {
  it('SEO-09: groups the sheets by brand, in alphabetical order, each brand by model', () => {
    const groups = vehicleGroups(
      [
        vehicle('Renault Kangoo 3', 'Renault'),
        vehicle('Dacia Jogger', 'Dacia'),
        vehicle('Citroën Berlingo 3', 'Citroën'),
        vehicle('Dacia Duster 3', 'Dacia'),
      ],
      'fr-FR',
      'Autres modèles',
    );
    expect(groups.map(group => [group.id, group.title, group.isBrand])).toEqual([
      ['citroen', 'Citroën', true],
      ['dacia', 'Dacia', true],
      ['renault', 'Renault', true],
    ]);
    expect(groups[1]?.vehicles.map(({ item }) => item.title)).toEqual([
      'Dacia Duster 3',
      'Dacia Jogger',
    ]);
  });

  it('DEC-430: sorts a brand by model, whatever the first words of the title', () => {
    const titles = [
      'Matelas pour Renault Kangoo 3 aménagé',
      'Dormir dans une Renault Twingo 3 aménagée',
      'Matelas pour Renault Captur 2 aménagé',
      'Dormir dans une Renault Clio 5 aménagée',
    ];
    const [renault] = vehicleGroups(
      titles.map(title => vehicle(title, 'Renault')),
      'fr-FR',
      'Autres modèles',
    );
    expect(renault?.vehicles.map(({ item }) => item.title)).toEqual([
      'Matelas pour Renault Captur 2 aménagé',
      'Dormir dans une Renault Clio 5 aménagée',
      'Matelas pour Renault Kangoo 3 aménagé',
      'Dormir dans une Renault Twingo 3 aménagée',
    ]);
  });

  it('SEO-09: puts the sheets without a brand in a last group', () => {
    const groups = vehicleGroups(
      [vehicle('Tesla Model Y', null), vehicle('Dacia Jogger', 'Dacia')],
      'en-GB',
      'Other models',
    );
    expect(groups.map(group => [group.id, group.isBrand])).toEqual([
      ['dacia', true],
      ['other-models', false],
    ]);
  });

  it('SEO-09: has no group without any sheet', () => {
    expect(vehicleGroups([], 'fr-FR', 'Autres modèles')).toEqual([]);
  });
});

describe('groupsOfBrand', () => {
  const groups = vehicleGroups(
    [vehicle('Dacia Jogger', 'Dacia'), vehicle('Renault Kangoo 3', 'Renault'), vehicle('X', null)],
    'fr-FR',
    'Autres modèles',
  );

  it('SEO-09: keeps the brand of the address only', () => {
    expect(groupsOfBrand(groups, 'dacia').map(group => group.title)).toEqual(['Dacia']);
  });

  it('SEO-09: shows every brand without a brand it knows', () => {
    expect(groupsOfBrand(groups, undefined)).toEqual(groups);
    expect(groupsOfBrand(groups, 'inconnue')).toEqual(groups);
    expect(groupsOfBrand(groups, ['dacia', 'renault'])).toEqual(groups);
  });
});
