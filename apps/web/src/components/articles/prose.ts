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
  // PAGE-15: a table of a few words by cell, whole on a phone.
  '& table': { width: '100%', borderCollapse: 'collapse', fontSize: 15, lineHeight: 1.45 },
  '& th, & td': {
    p: 1,
    textAlign: 'left',
    verticalAlign: 'top',
    borderBottom: 1,
    borderColor: 'divider',
    '&:first-of-type': { pl: 0 },
    '&:last-of-type': { pr: 0 },
  },
  '& th': { fontWeight: 600 },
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
  px: { xs: 2.5, sm: 3.5 },
  py: { xs: 2.25, sm: 2.75 },
  bgcolor: 'var(--mui-palette-secondary-light)',
  border: '1px solid color-mix(in srgb, var(--mui-palette-secondary-main) 14%, transparent)',
  borderLeft: '3px solid var(--mui-palette-secondary-main)',
  borderRadius: '14px',
  color: 'text.primary',
} as const;

/** The short answer of a page, in this box: the goal of a lesson (DEC-338), the summary of a sheet (PAGE-13). */
export const shortAnswerSx = { ...panelSx, m: 0, fontSize: 16, lineHeight: 1.65 } as const;

/** PAGE-07: the same box in the color of an error: what the photo of the page shows, and nobody should copy. */
export const cautionSx = {
  ...panelSx,
  bgcolor: 'var(--mui-palette-error-light)',
  borderColor: 'color-mix(in srgb, var(--mui-palette-error-main) 20%, transparent)',
  borderLeftColor: 'var(--mui-palette-error-main)',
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
  '& h2': { typography: 'h2', textWrap: 'pretty', mt: 1.5 },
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
    borderColor: 'color-mix(in srgb, var(--mui-palette-error-main) 20%, transparent)',
    borderLeftColor: 'var(--mui-palette-error-main)',
  },
  // PAGE-16, DEC-458: the photo of the author beside the title of his opinion, and the text under both.
  '& aside.opinion': {
    display: 'grid',
    gridTemplateColumns: 'auto 1fr',
    alignItems: 'center',
    columnGap: 1.25,
    '& > p': { gridColumn: '1 / -1' },
    '& > .MuiAvatar-root + p': { gridColumn: 2 },
  },
  // PAGE-12, DEC-420: the card of a video, its good points, and what isn't recommended.
  '& section': {
    display: 'flex',
    flexDirection: 'column',
    gap: 1.5,
    p: 2.5,
    bgcolor: 'background.paper',
    border: 1,
    borderColor: 'divider',
    borderRadius: '14px',
    '& strong': { fontWeight: 600 },
    '& .external': { ml: 0.75, verticalAlign: '-3px' },
    '& ul': { listStyle: 'none', pl: 0 },
    '& li': { position: 'relative', pl: 3 },
    '& li::before': { position: 'absolute', left: 0, fontWeight: 600 },
    '& .good-points li::before': { content: '"✓" / ""', color: 'success.main' },
    '& .bad-points li::before': { content: '"✕" / ""', color: 'error.main' },
  },
} as const;
