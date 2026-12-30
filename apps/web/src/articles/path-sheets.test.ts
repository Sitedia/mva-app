import { describe, expect, it, vi } from 'vitest';
import { listAllArticles } from '@/backend/articles';
import { listTranslations } from '@/backend/translations';
import { listPathSheets } from './path-sheets';
import { listVehicleSheets } from './vehicle-sheets';

vi.mock('server-only', () => ({}));
vi.mock('@/backend/articles', () => ({ listAllArticles: vi.fn() }));
vi.mock('@/backend/translations', () => ({ listTranslations: vi.fn() }));

const GUIDES = [
  { code: 'choisir-matelas', order: 13, contentType: 'guide' },
  { code: 'dacia-duster-3', order: null, contentType: 'vehicle' },
  { code: 'zone-grise', order: 9, contentType: 'guide' },
];
const TRANSLATIONS = [
  { code: 'choose-mattress', order: 13, contentType: 'guide' },
  { code: 'dacia-duster-3-bed', order: null, contentType: 'vehicle' },
  { code: 'grey-area', order: 9, contentType: 'guide' },
];

vi.mocked(listAllArticles).mockResolvedValue(GUIDES as never);
vi.mocked(listTranslations).mockResolvedValue(TRANSLATIONS as never);

const addresses = (sheets: { href: string }[]) => sheets.map(sheet => sheet.href);

describe('listPathSheets (DEC-436)', () => {
  it('gives the French sheets in the order of the path, without the models of car', async () => {
    expect(addresses(await listPathSheets('fr'))).toEqual([
      '/guides-pratiques/zone-grise',
      '/guides-pratiques/choisir-matelas',
    ]);
  });

  it('gives the translated sheets of another language, at their own addresses', async () => {
    expect(addresses(await listPathSheets('en'))).toEqual(['/en/grey-area', '/en/choose-mattress']);
    expect(listTranslations).toHaveBeenLastCalledWith('en');
  });
});

describe('listVehicleSheets (DEC-282, DEC-303)', () => {
  it('gives the models of car alone, in French', async () => {
    expect(addresses(await listVehicleSheets('fr'))).toEqual(['/guides-pratiques/dacia-duster-3']);
  });

  it('gives their translations in another language', async () => {
    expect(addresses(await listVehicleSheets('en'))).toEqual(['/en/dacia-duster-3-bed']);
  });
});
