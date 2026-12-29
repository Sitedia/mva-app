/**
 * DEC-419: the beds of a vehicle sheet, a card each, its drawing in volume and the tallest person it takes. A card opens a
 * drawer: how the bed is made, the three views of the author's board, then its own sizes, and nothing after. The warnings are
 * under the cards, once for all. DEC-429: under them, the beds that aren't recommended, each with a sign and its reason.
 */
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import type { Language } from '@mva/shared';
import {
  FRAMES,
  carDrawingPath,
  discouragedWords,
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
import { isIdea, type DiscouragedLayout, type ShownLayout } from '@/articles/shown-layouts';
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

type Discouraged = Sheet & { bed: DiscouragedLayout; hasOther: boolean };

export function DiscouragedLayouts({
  layouts,
  hasOther,
  ...sheet
}: Sheet & { layouts: DiscouragedLayout[]; hasOther: boolean }) {
  const text = sheet.messages.vehicleSizes.layouts;
  return (
    <Stack spacing={2} data-mva-section="non-recommandees">
      <h2>{text.discouraged.title}</h2>
      <Box sx={gridSx}>
        {layouts.map(bed => (
          <DrawerCard
            key={bed.index}
            name={`lit-${bed.index + 1}`}
            title={discouragedWords(bed, { hasOther, messages: sheet.messages }).name}
            closeLabel={text.close}
            card={<DiscouragedFace bed={bed} hasOther={hasOther} {...sheet} />}
          >
            <DiscouragedDetails bed={bed} hasOther={hasOther} {...sheet} />
          </DrawerCard>
        ))}
      </Box>
    </Stack>
  );
}

function DiscouragedFace({ bed, hasOther, ...sheet }: Discouraged) {
  const words = discouragedWords(bed, { hasOther, messages: sheet.messages });
  return (
    <Stack component="span" spacing={1.5}>
      <Box component="span" sx={{ position: 'relative', display: 'block' }}>
        <Drawing view="volume" {...bed} {...sheet} />
        <NotRecommendedSign />
      </Box>
      <Box component="span" sx={{ fontWeight: 500, fontSize: 17, lineHeight: 1.35 }}>
        {words.name}
      </Box>
      <Box component="span" sx={{ fontSize: 15, color: 'text.secondary' }}>
        {words.short}
      </Box>
      <Box component="span" sx={{ ...openSx, alignSelf: 'flex-end' }}>
        {sheet.messages.vehicleSizes.layouts.discouraged.open}
      </Box>
    </Stack>
  );
}

function DiscouragedDetails({ bed, hasOther, ...sheet }: Discouraged) {
  const { messages } = sheet;
  const words = discouragedWords(bed, { hasOther, messages });
  const sizes = orderedChecks(bed.layout).filter(
    ({ value, load }) => value !== null || load !== null,
  );
  return (
    <Stack spacing={2} data-mva-layout={bed.layout.status}>
      <Box sx={{ fontSize: 18, fontWeight: 500 }}>{words.name}</Box>
      <Box sx={{ position: 'relative', maxWidth: 420 }}>
        <Drawing view="volume" {...bed} {...sheet} />
        <NotRecommendedSign />
      </Box>
      <p>
        <strong>{words.short}.</strong> {words.why}
      </p>
      <p>{words.instead}</p>
      <BedSizes sizes={sizes} messages={messages} />
    </Stack>
  );
}

/** The sign of the road that forbids to park, over a corner of the drawing, whose colors stay (the author, 2026-12-29). */
function NotRecommendedSign() {
  return (
    <Box component="svg" viewBox="0 0 48 48" aria-hidden sx={signSx}>
      <circle cx="24" cy="24" r="23" fill="#ffffff" />
      <circle cx="24" cy="24" r="18.5" fill="#2563b0" stroke="#d3242b" strokeWidth="6" />
      <path d="M11.5 11.5l25 25" stroke="#d3242b" strokeWidth="6" />
    </Box>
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
            {...(!isTrail && { icon: <Icon name="person" size={16} /> })}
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
      ? `${sharedDrawingPath(language, drawnLayoutOf(layout))}${FRESH}`
      : carDrawingPath({ language, code, messages }, { layout, index, view });
  return (
    <Box
      component="img"
      src={source}
      alt={`${car}. ${layoutName(layout, messages)}. ${messages.vehicleSizes.layouts.views[view]}.`}
      width={FRAMES[view].width}
      height={FRAMES[view].height}
      loading="lazy"
      sx={imageSx}
    />
  );
}

const signSx = { position: 'absolute', top: 8, right: 8, width: 52, height: 52 } as const;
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
