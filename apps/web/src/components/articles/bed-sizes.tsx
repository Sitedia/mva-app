/** DEC-419: the measured sizes of a bed, a small table on a pale blue ground, a line each, with who measured it and a link to them. */
import { Fragment } from 'react';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import type { LayoutCheck } from '@mva/shared';
import { checkValue } from '@/articles/bed-layouts';
import type { Messages } from '@/messages/fr';

export function BedSizes({ sizes, messages }: { sizes: LayoutCheck[]; messages: Messages }) {
  const text = messages.vehicleSizes.layouts;
  return (
    <div>
      <Box sx={{ mb: 0.75, fontWeight: 600, fontSize: 15 }}>{text.sizesTitle}</Box>
      <Box component="dl" sx={tableSx}>
        {sizes.map(check => (
          <Box key={check.criterion} sx={rowSx}>
            <dt>
              {text.criteria[check.criterion]}
              {check.note === 'estimee' && (
                <Box component="span" sx={sourceSx}>
                  {text.estimated}
                </Box>
              )}
              {check.sources.length > 0 && (
                <Box component="span" sx={sourceSx}>
                  {messages.vehicleSizes.sourcesLabel(check.sources.length)}
                  {check.sources.map((source, index) => sourceLink(source, index))}
                </Box>
              )}
            </dt>
            <Box
              component="dd"
              sx={{ m: 0, fontWeight: 600, textAlign: 'right', whiteSpace: 'nowrap' }}
            >
              {checkValue(check, messages)}
            </Box>
          </Box>
        ))}
      </Box>
    </div>
  );
}

/** The name of a source, a link to its page when it has one: the author has none. */
function sourceLink({ name, url }: LayoutCheck['sources'][number], index: number) {
  return (
    <Fragment key={name}>
      {index > 0 && ', '}
      {url ? (
        <Link href={url} target="_blank" rel="nofollow noopener noreferrer" color="inherit">
          {name}
        </Link>
      ) : (
        name
      )}
    </Fragment>
  );
}

const tableSx = {
  m: 0,
  px: 2,
  py: 0.5,
  borderRadius: '10px',
  bgcolor: 'secondary.light',
  color: 'secondary.dark',
  fontSize: 15,
} as const;
const sourceSx = {
  display: 'block',
  color: 'text.secondary',
  fontSize: 13,
  lineHeight: 1.4,
} as const;
const rowSx = {
  display: 'flex',
  justifyContent: 'space-between',
  gap: 2,
  py: 1,
  '& + &': { borderTop: '1px solid', borderColor: 'background.default' },
} as const;
