/**
 * Minimalist park-style safety signage shown under the back button of every sheet and lesson.
 * Five vector pictograms (one mandatory rule, four prohibitions) remind visitors of the vital
 * precautions when sleeping in a car, adapted to light/dark themes (DS-03) and all languages. Its link opens the reason
 * of each rule (DEC-408), in the words of the Markdown version of the page.
 */
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { DetailsWindow } from '@/components/chat/details-window';
import type { Messages } from '@/messages/fr';

type RuleId = keyof Messages['safetySign']['rules'];

type Rule = {
  id: RuleId;
  kind: 'mandatory' | 'prohibition';
};

const RULES: readonly Rule[] = [
  { id: 'windows', kind: 'mandatory' },
  { id: 'engine', kind: 'prohibition' },
  { id: 'fire', kind: 'prohibition' },
  { id: 'heater', kind: 'prohibition' },
  { id: 'wood', kind: 'prohibition' },
];

type Properties = {
  messages: Messages['safetySign'];
  reasons: Messages['markdown']['safetyReasons'];
};

export function SafetySign({ messages, reasons }: Properties) {
  return (
    <Box role="region" aria-label={messages.title} data-mva-safety-sign="" sx={signSx}>
      <Typography component="div" variant="caption" sx={titleSx}>
        {messages.title}
      </Typography>
      <Box role="list" sx={gridSx}>
        {RULES.map((rule, index) => (
          <Box role="listitem" key={rule.id} sx={itemSx(index)}>
            <Pictogram rule={rule} />
            <Typography component="span" variant="caption" sx={labelSx}>
              {messages.rules[rule.id]}
            </Typography>
          </Box>
        ))}
      </Box>
      <Box sx={{ textAlign: 'center' }}>
        <DetailsWindow id="safety-reasons" title={messages.more}>
          <Box sx={reasonsSx}>
            {RULES.map(rule => (
              <div key={rule.id}>
                <Typography component="h3" sx={{ fontWeight: 600, fontSize: 15 }}>
                  {messages.rules[rule.id]}
                </Typography>
                <Typography variant="body2">{capitalized(reasons[rule.id])}</Typography>
              </div>
            ))}
          </Box>
        </DetailsWindow>
      </Box>
    </Box>
  );
}

/** The reasons follow a colon in the Markdown version; here each one starts a line. */
function capitalized(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Park-signage circular pictogram: blue ring for mandatory, error-red ring + slash for prohibition. */
function Pictogram({ rule }: { rule: Rule }) {
  const ringColor =
    rule.kind === 'prohibition'
      ? 'var(--mui-palette-error-main)'
      : 'var(--mui-palette-secondary-main)';
  return (
    <Box component="svg" viewBox="0 0 48 48" aria-hidden="true" focusable="false" sx={svgSx}>
      <circle cx="24" cy="24" r="21" fill="none" stroke={ringColor} strokeWidth="2.4" />
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Glyph id={rule.id} />
      </g>
      {rule.kind === 'prohibition' && (
        <>
          {/* Paper-colored halo keeps the diagonal slash crisp over the inner glyph. */}
          <line
            x1="10.5"
            y1="10.5"
            x2="37.5"
            y2="37.5"
            stroke="var(--mui-palette-background-paper)"
            strokeWidth="4.8"
            strokeLinecap="round"
          />
          <line
            x1="10.5"
            y1="10.5"
            x2="37.5"
            y2="37.5"
            stroke={ringColor}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </>
      )}
    </Box>
  );
}

function Glyph({ id }: { id: RuleId }) {
  switch (id) {
    case 'windows': {
      return (
        <>
          {/* Car door and slightly lowered window */}
          <path d="M13 33V21.5L19.5 15H34V33H13Z" />
          <path d="M13 25H34" />
          <path d="M18 19.5H31" />
          {/* Fresh air waves entering through the cracked window */}
          <path d="M14.5 12.5C16 11.2 17.5 13.8 19 12.5" />
          <path d="M22 12.5C23.5 11.2 25 13.8 26.5 12.5" />
        </>
      );
    }
    case 'engine': {
      return (
        <>
          {/* Engine block silhouette */}
          <path d="M15 21H18L20 18H29L31 21H34V29H31L29 31H19L17 29H15V21Z" />
          <path d="M21 15H27M24 15V18" />
          <path d="M12 22V28M12 25H15" />
          <path d="M36 22V28M34 25H36" />
        </>
      );
    }
    case 'fire': {
      return (
        <>
          {/* Flame */}
          <path d="M24 12C24 12 31 18.5 31 25.5C31 29.8 27.9 33 24 33C20.1 33 17 29.8 17 25.5C17 22.8 18.4 20.5 19.6 19C19.8 21 21 22 21 22C21 18 22.8 14.5 24 12Z" />
          <path d="M24 23C25.7 24.8 26.5 26.5 26.5 28.2C26.5 29.9 25.4 31 24 31C22.6 31 21.5 29.9 21.5 28.2C21.5 26.5 22.3 24.8 24 23Z" />
        </>
      );
    }
    case 'heater': {
      return (
        <>
          {/* Portable auxiliary heater with heat waves */}
          <rect x="14" y="23" width="20" height="11" rx="2" />
          <path d="M18 26.5V30.5M22 26.5V30.5M26 26.5V30.5M30 26.5V30.5" />
          <path d="M18.5 19.5C17.5 18 19.5 16.5 18.5 15" />
          <path d="M24 19.5C23 18 25 16.5 24 15" />
          <path d="M29.5 19.5C28.5 18 30.5 16.5 29.5 15" />
        </>
      );
    }
    case 'wood': {
      return (
        <>
          {/* Wooden planks */}
          <rect x="12" y="17" width="24" height="6" rx="1" />
          <rect x="12" y="26" width="24" height="6" rx="1" />
          <path d="M16 20H21M26 20H32M15 29H23M28 29H32" />
        </>
      );
    }
  }
}

const signSx = {
  // Cancels PageActions's mb: 3 so the sign sits cleanly at the standard 24 px rhythm below it.
  mt: -3,
  px: { xs: 1.5, sm: 2.5 },
  py: { xs: 1.75, sm: 2 },
  display: 'flex',
  flexDirection: 'column',
  gap: 2.25,
  bgcolor: 'background.paper',
  border: 1,
  borderColor: 'divider',
  borderRadius: 1,
} as const;

/** The window inherits the centered text of the link that opens it: its paragraphs start on the left. */
const reasonsSx = { display: 'grid', gap: 2, textAlign: 'left' } as const;

const titleSx = {
  textAlign: 'center',
  color: 'text.secondary',
  fontWeight: 600,
  fontSize: 11.5,
  letterSpacing: '0.07em',
  textTransform: 'uppercase',
} as const;

/**
 * 6-column grid on mobile so the 5 items form a balanced 3 + 2 layout without horizontal overflow;
 * 5 equal columns in a single park-signage row from tablet (`sm`) up.
 */
const gridSx = {
  display: 'grid',
  gridTemplateColumns: { xs: 'repeat(6, minmax(0, 1fr))', sm: 'repeat(5, minmax(0, 1fr))' },
  columnGap: { xs: 1, sm: 1.5 },
  rowGap: 1.75,
} as const;

const MOBILE_COLUMNS = ['span 2', 'span 2', 'span 2', '2 / span 2', '4 / span 2'] as const;

function itemSx(index: number) {
  return {
    gridColumn: { xs: MOBILE_COLUMNS[index] ?? 'span 2', sm: 'auto' },
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 0.75,
    textAlign: 'center',
  } as const;
}

const svgSx = {
  width: { xs: 42, sm: 46 },
  height: { xs: 42, sm: 46 },
  flexShrink: 0,
  color: 'text.primary',
} as const;

const labelSx = {
  fontSize: 12,
  lineHeight: 1.3,
  color: 'text.primary',
  textWrap: 'balance',
} as const;
