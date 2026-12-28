/**
 * DEC-419: the beds of a vehicle sheet, a card each, its drawing in volume and the tallest person it takes. A card opens a
 * drawer: how the bed is made, the four views of the author's board, its own sizes, what it asks for, and its lesson.
 */
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import type { Language, StandardLayout } from '@mva/shared';
import Link from 'next/link';
import {
  FRAMES,
  carDrawingPath,
  checkValue,
  drawnLayoutOf,
  layoutAnswer,
  layoutName,
  layoutText,
  sharedDrawingPath,
  type View,
} from '@/articles/bed-layouts';
import { isFitting, type ShownLayout } from '@/articles/shown-layouts';
import { DrawerCard } from '@/components/layout/drawer-card';
import type { Messages } from '@/messages/fr';
import { showroomPath } from '@/navigation/paths';
import { sizesTableSx } from './sizes-table-style';

type Sheet = { code: string; car: string; language: Language; messages: Messages };
type LayoutProperties = Sheet & ShownLayout;

const VIEWS: View[] = ['volume', 'top', 'side', 'rear'];

export function BedLayouts({ layouts, ...sheet }: Sheet & { layouts: ShownLayout[] }) {
  const { car, messages } = sheet;
  return (
    <Stack spacing={2}>
      <h3>{messages.vehicleSizes.layouts.title(car)}</h3>
      <Box sx={gridSx}>
        {layouts.map(shown => (
          <DrawerCard
            key={shown.index}
            name={`lit-${shown.index + 1}`}
            title={layoutName(shown.layout, messages)}
            closeLabel={messages.vehicleSizes.layouts.close}
            card={<CardFace {...shown} {...sheet} />}
          >
            <LayoutDetails {...shown} {...sheet} />
          </DrawerCard>
        ))}
      </Box>
    </Stack>
  );
}

/** Inside a button: only `span`s. The words at its foot look like a button, so that the card shows it opens. */
function CardFace(properties: LayoutProperties) {
  const { layout, messages } = properties;
  return (
    <Stack component="span" spacing={1.5}>
      <Drawing view="volume" {...properties} />
      <Box component="span" sx={{ fontWeight: 500, fontSize: 17, lineHeight: 1.35 }}>
        {layoutName(layout, messages)}
      </Box>
      <Stack
        component="span"
        direction="row"
        useFlexGap
        sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}
      >
        <Chip component="span" size="small" label={layoutAnswer(layout, messages)} />
        <Box component="span" sx={openSx}>
          {messages.vehicleSizes.layouts.open}
        </Box>
      </Stack>
    </Stack>
  );
}

function LayoutDetails(properties: LayoutProperties) {
  const { layout, messages, language } = properties;
  const text = messages.vehicleSizes.layouts;
  const gear = layout.gear.filter(isOwnGear);
  return (
    <Stack spacing={2} data-mva-layout={layout.status}>
      <h4>{layoutName(layout, messages)}</h4>
      <p>{layoutText(layout, messages)}</p>
      <Views {...properties} />
      <Table size="small" sx={sizesTableSx}>
        <TableBody>
          {layout.checks.map(check => (
            <TableRow key={check.criterion}>
              <TableCell component="th" scope="row">
                {text.criteria[check.criterion]}
              </TableCell>
              <TableCell>{checkValue(check, messages)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {gear.length > 0 && <GearList gear={gear} text={text} language={language} />}
      {layout.lesson && <Link href={layout.lesson}>{text.lesson}</Link>}
    </Stack>
  );
}

type GearText = Messages['vehicleSizes']['layouts'];
type Gear = StandardLayout['gear'][number];
type OwnGear = Gear & { item: keyof GearText['gear'] };

function isOwnGear(gear: Gear): gear is OwnGear {
  return gear.item === 'pack' || gear.item === 'pont-de-siege' || gear.item === 'sacs';
}

/** What this bed asks for and the others don't; a product leads to its page, never to a shop. */
function GearList({
  gear,
  text,
  language,
}: {
  gear: OwnGear[];
  text: GearText;
  language: Language;
}) {
  return (
    <div>
      <Box sx={{ fontWeight: 500 }}>{text.gearTitle}</Box>
      <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
        {gear.map(({ item, product }) => (
          <li key={item}>
            {product ? (
              <Link href={showroomPath(product, language)}>{text.gear[item]}</Link>
            ) : (
              text.gear[item]
            )}
          </li>
        ))}
      </Box>
    </div>
  );
}

/** One view at a time, the edge of the next one in sight; the keyboard scrolls them too. */
function Views(properties: LayoutProperties) {
  const text = properties.messages.vehicleSizes.layouts;
  return (
    <Box role="region" aria-label={text.allViews} tabIndex={0} sx={viewsSx}>
      {VIEWS.map(view => (
        <Box key={view} component="figure" sx={figureSx}>
          <Drawing view={view} {...properties} />
          <Box component="figcaption" sx={{ mt: 0.5, fontSize: 13, color: 'text.secondary' }}>
            {text.views[view]}
          </Box>
        </Box>
      ))}
    </Box>
  );
}

function Drawing({
  view,
  layout,
  index,
  code,
  car,
  language,
  messages,
}: LayoutProperties & { view: View }) {
  const source =
    view === 'top'
      ? carDrawingPath(language, code, index)
      : sharedDrawingPath(language, drawnLayoutOf(layout), view);
  return (
    <Box
      component="img"
      src={source}
      alt={`${car}. ${layoutName(layout, messages)}. ${messages.vehicleSizes.layouts.views[view]}.`}
      width={FRAMES[view].width}
      height={FRAMES[view].height}
      loading="lazy"
      sx={isFitting(layout) ? imageSx : { ...imageSx, filter: 'grayscale(1)', opacity: 0.55 }}
    />
  );
}

const gridSx = {
  display: 'grid',
  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
  gap: 2,
} as const;
const openSx = {
  px: 2,
  py: 0.75,
  borderRadius: 999,
  bgcolor: 'text.primary',
  color: 'background.default',
  fontSize: 15,
  fontWeight: 500,
} as const;
const viewsSx = {
  display: 'flex',
  gap: 1.5,
  overflowX: 'auto',
  overscrollBehaviorX: 'contain',
  scrollSnapType: 'x mandatory',
  pb: 1,
} as const;
const figureSx = {
  m: 0,
  flex: { xs: '0 0 88%', sm: '0 0 70%' },
  scrollSnapAlign: 'start',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
} as const;
const imageSx = {
  display: 'block',
  width: '100%',
  height: 'auto',
  my: 'auto',
  borderRadius: '8px',
  bgcolor: '#ffffff',
} as const;
