/**
 * DEC-373, DEC-389, DEC-415, DEC-419: under the first chapter of a vehicle sheet, « will a bed fit? »: the beds, each with
 * its own sizes in its drawer, then one table of the sizes of the car, the same on every sheet, with its sources under
 * it, and how the reader measures their own car.
 */
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import type { Language, VehicleSizes as Sizes } from '@mva/shared';
import { discouragedLayouts, isIdea, shownLayouts } from '@/articles/shown-layouts';
import {
  blocksOf,
  cellNotes,
  sizeLines,
  sizeText,
  sourcesOf,
  sourcesText,
  type SizeLine,
} from '@/articles/vehicle-sizes';
import { Icon } from '@/components/layout/icon';
import { staticPathOf } from '@/languages/language-paths';
import type { Messages } from '@/messages/fr';
import { BedLayouts, DiscouragedLayouts } from './bed-layouts';
import { sizesTableSx } from './sizes-table-style';

type Properties = {
  sizes: Sizes;
  name: string;
  /** The code of the sheet in the language of the page, for the addresses of its drawings. */
  code: string;
  language: Language;
  messages: Messages;
};

export function VehicleSizes({ sizes, name, code, language, messages }: Properties) {
  const text = messages.vehicleSizes;
  const layouts = shownLayouts(blocksOf(sizes).layouts);
  const discouraged = discouragedLayouts(blocksOf(sizes).layouts);
  const sheet = { code, car: name, language, messages };
  const lines = sizeLines(sizes, { text, car: name });
  const sources = sourcesOf(lines);
  return (
    <Box component="aside" data-mva-section="cotes" sx={boxSx}>
      {layouts.length > 0 && <BedLayouts layouts={layouts} {...sheet} />}
      {layouts.length === 0 && discouraged.length === 0 && (
        <Stack spacing={2}>
          <h2>{text.layouts.title}</h2>
          <Alert severity="info">{text.layouts.none}</Alert>
        </Stack>
      )}
      {discouraged.length > 0 && (
        <DiscouragedLayouts layouts={discouraged} hasOther={layouts.length > 0} {...sheet} />
      )}
      {lines.length > 0 && (
        <Stack spacing={1}>
          <h2>{text.title(name)}</h2>
          <SizesTable lines={lines} messages={messages} />
          {sources.length > 0 && <Box sx={noteSx}>{sourcesText(sources, text)}</Box>}
        </Stack>
      )}
      {layouts.every(({ layout }) => isIdea(layout)) && <MeasureGuide text={text} />}
      <CheckLink language={language} messages={messages} />
    </Box>
  );
}

/** DEC-446: toward « Vérifier mon aménagement », for a reader whose car is already converted. */
function CheckLink({ language, messages }: { language: Language; messages: Messages }) {
  return (
    <Stack spacing={1.5} sx={{ alignItems: 'center', textAlign: 'center' }}>
      <p>{messages.vehicleSizes.checkText}</p>
      <Button
        href={staticPathOf(language, 'layoutCheck')}
        variant="outlined"
        endIcon={<Icon name="next" size={17} />}
      >
        {messages.navigation.layoutCheck}
      </Button>
    </Stack>
  );
}

/** How to measure one's own car, for a car whose sheet shows no bed that fits (DEC-419), or a kit to try (DEC-428). */
function MeasureGuide({ text }: { text: Messages['vehicleSizes'] }) {
  return (
    <Stack spacing={1}>
      <h2>{text.measureTitle}</h2>
      <p>{text.measureIntro}</p>
      <ol>
        {text.measureSteps.map(step => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </Stack>
  );
}

function SizesTable({ lines, messages }: { lines: SizeLine[]; messages: Messages }) {
  const text = messages.vehicleSizes;
  return (
    <Table size="small" sx={sizesTableSx}>
      <TableHead>
        <TableRow>
          <TableCell scope="col">{text.size}</TableCell>
          <TableCell scope="col">{text.measure}</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {lines.map(({ size, values }) => (
          <TableRow key={size}>
            <TableCell component="th" scope="row">
              {text.sizes[size]}
            </TableCell>
            <TableCell>
              {values.map(({ cell, of }, index) => (
                <div key={index}>
                  {sizeText(cell, messages.site.locale, text.range)}
                  <Box component="small" sx={noteSx}>
                    {[of, cellNotes(cell, text)].filter(Boolean).join(', ')}
                  </Box>
                </div>
              ))}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

const boxSx = {
  '&&': { p: 0, bgcolor: 'transparent', borderLeft: 0, borderRadius: 0, gap: 3 },
  '& p': { m: 0, fontSize: 15 },
  '& ol': { m: 0, pl: 3, fontSize: 15 },
} as const;

const noteSx = { display: 'block', fontSize: 13, color: 'text.secondary' } as const;
