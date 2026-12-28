/**
 * DEC-415: the four layouts of the bed of a vehicle sheet, the best first, each folded under its name and the tallest
 * person it takes; the first one is open. A layout holds the drawing in volume, then the other views of the author's
 * board on the side, what decides it, and its lesson. The drawings of a layout that doesn't fit stay grey.
 */
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import type { Language, StandardLayout } from '@mva/shared';
import Link from 'next/link';
import {
  FRAMES,
  carDrawingPath,
  checkText,
  drawnLayoutOf,
  isFitting,
  layoutAnswer,
  layoutName,
  layoutText,
  sharedDrawingPath,
  type View,
} from '@/articles/bed-layouts';
import { PlainAccordion } from '@/components/layout/plain-accordion';
import type { Messages } from '@/messages/fr';
import { showroomPath } from '@/navigation/paths';

type Sheet = { code: string; car: string; language: Language; messages: Messages };
type Properties = Sheet & { layouts: StandardLayout[] };

const VIEWS: View[] = ['volume', 'top', 'side', 'rear'];

export function BedLayouts({ layouts, ...sheet }: Properties) {
  const { messages } = sheet;
  return (
    <div>
      <h3>{messages.vehicleSizes.layouts.title(sheet.car)}</h3>
      {layouts.map((layout, index) => (
        <PlainAccordion
          key={layoutName(layout, messages)}
          isOpenAtFirst={index === 0}
          title={<Head layout={layout} messages={messages} />}
        >
          <LayoutDetails layout={layout} index={index} {...sheet} />
        </PlainAccordion>
      ))}
    </div>
  );
}

function Head({ layout, messages }: { layout: StandardLayout; messages: Messages }) {
  const answer = layoutAnswer(layout, messages);
  return (
    <Stack useFlexGap spacing={0.5} sx={{ alignItems: 'flex-start' }}>
      <Box component="span" sx={{ fontWeight: 500 }}>
        {layoutName(layout, messages)}
      </Box>
      {layout.status === 'sans-objet' ? (
        <Box component="span" sx={{ fontSize: 14, color: 'text.secondary' }}>
          {answer}
        </Box>
      ) : (
        <Chip size="small" label={answer} variant={isFitting(layout) ? 'filled' : 'outlined'} />
      )}
    </Stack>
  );
}

type LayoutProperties = Sheet & { layout: StandardLayout; index: number };

function LayoutDetails({ layout, index, ...sheet }: LayoutProperties) {
  const { messages } = sheet;
  const text = messages.vehicleSizes.layouts;
  return (
    <Stack spacing={1.5} data-mva-layout={layout.status}>
      <p>{layoutText(layout, messages)}</p>
      <Views layout={layout} index={index} {...sheet} />
      {layout.checks.length > 0 && (
        <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
          {layout.checks.map(check => (
            <li key={check.criterion}>{checkText(check, messages)}</li>
          ))}
        </Box>
      )}
      <Bedding layout={layout} language={sheet.language} messages={messages} />
      {layout.lesson && <Link href={layout.lesson}>{text.lesson}</Link>}
    </Stack>
  );
}

/** DEC-417: the mattresses of this bed, then what to buy for it; a product leads to its page, never to a shop. */
function Bedding({
  layout,
  language,
  messages,
}: Pick<LayoutProperties, 'layout' | 'language' | 'messages'>) {
  const text = messages.vehicleSizes.layouts;
  return (
    <>
      {layout.mattresses.length > 0 && (
        <div>
          <Box sx={{ fontWeight: 500 }}>{text.mattressTitle}</Box>
          <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
            {layout.mattresses.map(kind => (
              <li key={kind}>{text.mattresses[kind]}</li>
            ))}
          </Box>
        </div>
      )}
      {layout.gear.length > 0 && (
        <div>
          <Box sx={{ fontWeight: 500 }}>{text.gearTitle}</Box>
          <Box component="ol" sx={{ m: 0, pl: 2.5 }}>
            {layout.gear.map(({ item, product }) => (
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
      )}
    </>
  );
}

/** One view at a time, the edge of the next one in sight; the keyboard scrolls them too. */
function Views({ layout, index, code, car, language, messages }: LayoutProperties) {
  const text = messages.vehicleSizes.layouts;
  const greyed = isFitting(layout) ? {} : { filter: 'grayscale(1)', opacity: 0.55 };
  return (
    <Box role="region" aria-label={text.allViews} tabIndex={0} sx={viewsSx}>
      {VIEWS.map(view => (
        <Box key={view} component="figure" sx={figureSx}>
          <Box
            component="img"
            src={
              view === 'top'
                ? carDrawingPath(language, code, index)
                : sharedDrawingPath(language, drawnLayoutOf(layout), view)
            }
            alt={`${car}. ${layoutName(layout, messages)}. ${text.views[view]}.`}
            width={FRAMES[view].width}
            height={FRAMES[view].height}
            loading="lazy"
            sx={{ ...imageSx, ...greyed }}
          />
          <Box component="figcaption" sx={{ mt: 0.5, fontSize: 13, color: 'text.secondary' }}>
            {text.views[view]}
          </Box>
        </Box>
      ))}
    </Box>
  );
}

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
