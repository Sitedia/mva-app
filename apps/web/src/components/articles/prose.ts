/**
 * The look of a text written in Markdown (MD-01, DEC-334): an article, an answer of the chat, a legal page. Its blocks
 * one under the other with the same space between all of them, without any margin of their own.
 */

/** The size and the headings of a text, without the space between its blocks. */
export const textStyles = {
  '& p, & h2, & h3, & ul, & ol, & blockquote': { m: 0 },
  '& h2': { typography: 'h2', textWrap: 'pretty' },
  '& h3': { typography: 'h3', textWrap: 'pretty' },
  '& ul, & ol': { p: 0, pl: 2.5 },
  '& li + li': { mt: 0.75 },
  '& li > p + p, & li > ul, & li > ol': { mt: 0.75 },
  '& strong, & b': { fontWeight: 600 },
  '& blockquote': { pl: 2, borderLeft: 1, borderColor: 'divider', color: 'text.secondary' },
} as const;

export const proseSx = {
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
  overflowWrap: 'break-word',
  ...textStyles,
} as const;

/** DEC-338, PANO-03: a pale box of the secondary color, ruled on its left, for what a page wants read first. */
export const panelSx = {
  px: 2.5,
  py: 2,
  bgcolor: 'var(--mui-palette-secondary-light)',
  borderLeft: '4px solid var(--mui-palette-secondary-main)',
  borderRadius: 1,
  color: 'text.primary',
} as const;

/** PAGE-07: the same box in the color of an error: what the photo of the page shows, and nobody should copy. */
export const cautionSx = {
  ...panelSx,
  bgcolor: 'var(--mui-palette-error-light)',
  borderColor: 'var(--mui-palette-error-main)',
  display: 'flex',
  flexDirection: 'column',
  gap: 1.5,
  '& strong': { fontWeight: 600 },
} as const;

/** The text of an article: 16 px, and its blocks further apart; DEC-268: without bold. */
export const articleSx = {
  ...proseSx,
  gap: 3,
  fontSize: 16,
  lineHeight: 1.65,
  '& strong, & b': { fontWeight: 'inherit' },
  '& aside': {
    ...panelSx,
    display: 'flex',
    flexDirection: 'column',
    gap: 1.5,
    '& strong': { fontWeight: 600 },
  },
  // PAGE-10, DEC-412: the warning of a chapter.
  '& aside[role="note"]': {
    bgcolor: 'var(--mui-palette-error-light)',
    borderColor: 'var(--mui-palette-error-main)',
  },
  // PAGE-12, DEC-420: the card of a video, its good points, and what isn't recommended.
  '& section': {
    display: 'flex',
    flexDirection: 'column',
    gap: 1.5,
    p: 2,
    border: 1,
    borderColor: 'divider',
    borderRadius: '12px',
    '& strong': { fontWeight: 600 },
    '& ul': { listStyle: 'none', pl: 0 },
    '& li': { position: 'relative', pl: 3 },
    '& li::before': { position: 'absolute', left: 0, fontWeight: 600 },
    '& .good-points li::before': { content: '"✓" / ""', color: 'success.main' },
    '& .bad-points li::before': { content: '"✕" / ""', color: 'error.main' },
  },
} as const;
