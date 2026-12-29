/**
 * DEC-419: the beds of a vehicle sheet, a card each, its drawing in volume and the tallest person it takes. A card opens a
 * drawer: how the bed is made, the three views of the author's board, then its own sizes, and nothing after. The warnings are
 * under the cards, once for all.
 */
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import type { Language } from '@mva/shared';
import {
  FRAMES,
  carDrawingPath,
  drawnLayoutOf,
  layoutAdvantages,
  layoutAnswer,
  layoutBudget,
  layoutName,
  layoutText,
  orderedChecks,
  sharedDrawingPath,
  type View,
} from '@/articles/bed-layouts';
import { isFitting, isIdea, type ShownLayout } from '@/articles/shown-layouts';
import { DrawerCard } from '@/components/layout/drawer-card';
import { Icon } from '@/components/layout/icon';
import type { Messages } from '@/messages/fr';
import { BedSizes } from './bed-sizes';

type Sheet = { code: string; car: string; language: Language; messages: Messages };
type LayoutProperties = Sheet & ShownLayout;

/** On the workstation, an address that no browser has kept: a drawing changes with the code. */
const FRESH = process.env['NODE_ENV'] === 'development' ? '?local' : '';
const VIEWS: View[] = ['volume', 'top', 'side'];

export function BedLayouts({ layouts, ...sheet }: Sheet & { layouts: ShownLayout[] }) {
  const { messages } = sheet;
  return (
    <Stack spacing={2}>
      <h2>{messages.vehicleSizes.layouts.title}</h2>
      <Box sx={gridSx}>
        {layouts.map(shown => (
          <DrawerCard
            key={shown.index}
            name={`lit-${shown.index + 1}`}
            title={layoutName(shown.layout, messages)}
            closeLabel={messages.vehicleSizes.layouts.close}
            card={<CardFace {...shown} {...sheet} />}
            isDashed={isIdea(shown.layout)}
          >
            <LayoutDetails {...shown} {...sheet} />
          </DrawerCard>
        ))}
      </Box>
      <Alert severity="warning">{messages.vehicleSizes.layouts.warnings.sizes}</Alert>
    </Stack>
  );
}

/** Inside a button: only `span`s. The words at its foot look like a button, so that the card shows it opens. */
function CardFace(properties: LayoutProperties) {
  const { layout, messages } = properties;
  const isTrail = isIdea(layout);
  const answer = isTrail
    ? messages.vehicleSizes.layouts.idea.label
    : layoutAnswer(layout, messages);
  const budget = layoutBudget(layout, messages);
  return (
    <Stack component="span" spacing={1.5}>
      <Drawing view="volume" {...properties} />
      <Box component="span" sx={{ fontWeight: 500, fontSize: 17, lineHeight: 1.35 }}>
        {layoutName(layout, messages)}
      </Box>
      {budget && (
        <Box component="span" sx={{ fontSize: 15, color: 'text.secondary' }}>
          {budget}
        </Box>
      )}
      <Stack
        component="span"
        direction="row"
        useFlexGap
        sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}
      >
        {answer && (
          <Chip
            component="span"
            size="small"
            label={answer}
            {...(isFitting(layout) && !isTrail && { icon: <Icon name="person" size={16} /> })}
          />
        )}
        <Box component="span" sx={{ ...openSx, ml: 'auto' }}>
          {messages.vehicleSizes.layouts.open}
        </Box>
      </Stack>
    </Stack>
  );
}

function LayoutDetails(properties: LayoutProperties) {
  const { layout, messages } = properties;
  const budget = layoutBudget(layout, messages);
  const sizes = orderedChecks(layout).filter(({ value }) => value !== null);
  return (
    <Stack spacing={2} data-mva-layout={layout.status}>
      <Box sx={{ fontSize: 18, fontWeight: 500 }}>{layoutName(layout, messages)}</Box>
      <p>{layoutText(layout, messages)}</p>
      {budget && layout.budget && (
        <Box>
          <Box sx={{ fontWeight: 500 }}>{budget}</Box>
          <Box sx={{ fontSize: 14, color: 'text.secondary' }}>
            {messages.vehicleSizes.layouts.budgetCovers[layout.budget.covers]}
          </Box>
        </Box>
      )}
      <Box component="ul" sx={advantagesSx}>
        {layoutAdvantages(layout, messages).map(advantage => (
          <li key={advantage}>{advantage}</li>
        ))}
      </Box>
      <Views {...properties} />
      {sizes.length > 0 && <BedSizes sizes={sizes} messages={messages} />}
    </Stack>
  );
}

/** The ticks of the good points of a video (`articleSx`); « && »: over the lists of an article. */
const advantagesSx = {
  '&&': { listStyle: 'none', m: 0, p: 0, fontSize: 15 },
  '& li': { position: 'relative', pl: 3 },
  '& li::before': {
    content: '"✓" / ""',
    position: 'absolute',
    left: 0,
    fontWeight: 600,
    color: 'success.main',
  },
} as const;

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
    view === 'volume'
      ? sharedDrawingPath(language, drawnLayoutOf(layout))
      : carDrawingPath(language, code, { index, view });
  return (
    <Box
      component="img"
      src={`${source}${FRESH}`}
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
  // Under a finger, its bar flashed each time a fold of the drawer opened; the edge of the next view says it slides.
  '@media (pointer: coarse)': { scrollbarWidth: 'none' },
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
