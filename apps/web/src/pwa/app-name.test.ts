/**
 * PWA-01: the installed application of DEV and of the workstation has its own name.
 */
import { describe, expect, it } from 'vitest';
import { appName } from './app-name';

describe('appName (PWA-01)', () => {
  it('keeps the name of the site in production', () => {
    expect(appName('https://ma-voiture-amenagee.fr')).toEqual({
      name: 'Ma Voiture Aménagée',
      shortName: 'Ma Voiture',
    });
  });

  it('names DEV "MVA Dev"', () => {
    expect(appName('https://dev.ma-voiture-amenagee.fr').name).toBe('MVA Dev');
  });

  it('names the workstation "MVA Local"', () => {
    expect(appName('http://localhost:3000').name).toBe('MVA Local');
  });
});
