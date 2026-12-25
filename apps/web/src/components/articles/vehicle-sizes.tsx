/**
 * DEC-373, DEC-387, DEC-389: under the first chapter of a vehicle sheet, « will a bed fit? » in figures: one table per setup
 * of the bed, then the common sizes, all measured, and how the reader measures their own car. No source here: they are in
 * « Sources ».
 */
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import type { VehicleSizes as Sizes } from '@mva/shared';
import {
  blocksOf,
  cellNotes,
  columnName,
  setupName,
  sizeText,
  type Table as SizesTable,
} from '@/articles/vehicle-sizes';
import type { Messages } from '@/messages/fr';
import { VehicleDrawing } from './vehicle-drawing';

type Properties = {
  sizes: Sizes;
  name: string;
  /** The address of the drawing of a setup, by its place among the setups. */
  drawingPath: (index: number) => string;
  messages: Messages;
};

export function VehicleSizes({ sizes, name, drawingPath, messages }: Properties) {
  const text = messages.vehicleSizes;
  const { configurations, common } = blocksOf(sizes);
  return (
    <Box component="aside" data-mva-section="cotes" sx={boxSx}>
      {(configurations.length > 0 || common) && <h3>{text.title(name)}</h3>}
      {configurations.map((layout, index) => (
        <Stack key={setupName(layout, text)} spacing={1}>
          <h4>{setupName(layout, text)}</h4>
          {layout.drawing && (
            <VehicleDrawing
              layout={layout}
              drawing={layout.drawing}
              car={name}
              path={drawingPath(index)}
              messages={messages}
            />
          )}
          {layout.rows.length > 0 && <Rows table={layout} name={name} messages={messages} />}
        </Stack>
      ))}
      {common && (
        <Stack spacing={1}>
          {configurations.length > 0 && <h4>{text.common}</h4>}
          <Rows table={common} name={name} messages={messages} />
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

type RowsProperties = { table: SizesTable; name: string; messages: Messages };

function Rows({ table, name, messages }: RowsProperties) {
  const text = messages.vehicleSizes;
  return (
    <Box sx={{ overflowX: 'auto' }}>
      <Table size="small" sx={tableSx}>
        <TableHead>
          <TableRow>
            <TableCell scope="col">{text.size}</TableCell>
            {table.versions.map((version, column) => (
              <TableCell key={column} scope="col">
                {columnName(table, version, { text, car: name })}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {table.rows.map(({ size, cells }) => (
            <TableRow key={size}>
              <TableCell component="th" scope="row">
                {text.sizes[size]}
              </TableCell>
              {cells.map((cell, column) => (
                <TableCell key={column}>
                  {cell ? sizeText(cell, size, messages.site.locale, text.range) : '–'}
                  {cell && (
                    <Box component="small" sx={noteSx}>
                      {cellNotes(cell, text)}
                    </Box>
                  )}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );
}

const boxSx = {
  '&&': { p: 0, bgcolor: 'transparent', borderLeft: 0, borderRadius: 0, gap: 3 },
  '& h4': { m: 0, fontSize: 16, fontWeight: 500 },
  '& p': { m: 0, fontSize: 15 },
  '& ol': { m: 0, pl: 3, fontSize: 15 },
} as const;

const tableSx = {
  '& th:first-of-type': { width: '55%' },
  '& th, & td': { fontSize: 15, verticalAlign: 'top', pl: 0, pr: 2 },
  '& tbody th': { fontWeight: 400, color: 'text.secondary' },
  '& thead th': { fontWeight: 500 },
} as const;

const noteSx = { display: 'block', fontSize: 13, color: 'text.secondary' } as const;
