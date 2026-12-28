/**
 * DEC-373, DEC-389, DEC-415, DEC-419: under the first chapter of a vehicle sheet, « will a bed fit? »: the beds, each with
 * its own sizes in its drawer, then one table of the sizes of the car, the same on every sheet, with its sources under
 * it, and how the reader measures their own car.
 */
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import type { Language, VehicleSizes as Sizes } from '@mva/shared';
import { shownLayouts } from '@/articles/shown-layouts';
import {
  blocksOf,
  cellNotes,
  sizeLines,
  sizeText,
  sourcesOf,
  type SizeLine,
} from '@/articles/vehicle-sizes';
import type { Messages } from '@/messages/fr';
import { BedLayouts } from './bed-layouts';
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
  const lines = sizeLines(sizes, { text, car: name });
  const sources = sourcesOf(sizes);
  return (
    <Box component="aside" data-mva-section="cotes" sx={boxSx}>
      {layouts.length > 0 && (
        <BedLayouts
          layouts={layouts}
          code={code}
          car={name}
          language={language}
          messages={messages}
        />
      )}
      {lines.length > 0 && (
        <Stack spacing={1}>
          <h3>{text.title(name)}</h3>
          <SizesTable lines={lines} messages={messages} />
          {sources.length > 0 && <Box sx={noteSx}>{text.sources(sources)}</Box>}
        </Stack>
      )}
      <Stack spacing={1}>
        <h3>{text.measureTitle}</h3>
        <p>{text.measureIntro}</p>
        <ol>
          {text.measureSteps.map(step => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </Stack>
    </Box>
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
                  {sizeText(cell, size, messages.site.locale, text.range)}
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
  '& h4': { m: 0, fontSize: 18, fontWeight: 500 },
  '& p': { m: 0, fontSize: 15 },
  '& ol': { m: 0, pl: 3, fontSize: 15 },
} as const;

const noteSx = { display: 'block', fontSize: 13, color: 'text.secondary' } as const;
