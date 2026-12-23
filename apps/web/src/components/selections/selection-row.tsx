/**
 * « Kits pour s'équiper » (SEL-04, DEC-206, DEC-209, DEC-210), the lists of products at the end of a road trip, as the
 * tiles of a kit in a sheet (TILE-01). Each is a `li[data-code]` of the section `materiel`, which the measure of the
 * audience watches (ANA-03). No list, no row.
 */
import Stack from '@mui/material/Stack';
import type { SelectionItem } from '@mva/shared';
import { readShops } from '@/backend/shops';
import { KitTile } from '@/components/articles/text-tile';
import { Section } from '@/components/layout/section';
import { requestMessages } from '@/messages/request';

export async function SelectionRow({ selections }: { selections: SelectionItem[] }) {
  const messages = await requestMessages();
  if (selections.length === 0) return null;
  const shops = await readShops();
  return (
    <Section id="gear" title={messages.article.gear} measure="materiel">
      <Stack component="ul" spacing={3} sx={{ m: 0, p: 0, listStyle: 'none' }}>
        {selections.map(selection => (
          <li key={selection.code} data-code={selection.code} data-circle="near">
            <KitTile kit={selection} shops={shops} place="selection-row" />
          </li>
        ))}
      </Stack>
    </Section>
  );
}
