/**
 * « Sommaire » (PAGE-14, DEC-437): the chapters of a long sheet, folded over the first one, in a native `<details>` that
 * opens without JavaScript. A link stops under the bar (`scroll-padding-top` of `theme.css`).
 */
import Box from '@mui/material/Box';
import type { GetArticleAnswer } from '@mva/shared';
import { tableOfContents } from '@/articles/table-of-contents';

type Properties = { label: string; article: GetArticleAnswer };

export function TableOfContents({ label, article }: Properties) {
  const links = tableOfContents(article);
  if (links.length === 0) return null;
  return (
    <Box component="nav" aria-label={label} sx={contentsSx}>
      <details>
        <summary>{label}</summary>
        <ol>
          {links.map(({ id, title }) => (
            <li key={id}>
              <a href={`#${id}`}>{title}</a>
            </li>
          ))}
        </ol>
      </details>
    </Box>
  );
}

const contentsSx = {
  bgcolor: 'background.paper',
  border: 1,
  borderColor: 'divider',
  borderRadius: '14px',
  overflow: 'hidden',
  fontSize: 15,
  lineHeight: 1.6,
  '& summary': {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 2,
    px: { xs: 2.25, sm: 2.75 },
    py: 1.6,
    fontWeight: 500,
    cursor: 'pointer',
    listStyle: 'none',
    color: 'text.primary',
    userSelect: 'none',
    '&::-webkit-details-marker': { display: 'none' },
    '&::after': {
      content: '""',
      width: 7,
      height: 7,
      flexShrink: 0,
      borderRight: '1.5px solid currentColor',
      borderBottom: '1.5px solid currentColor',
      transform: 'rotate(45deg) translateY(-2px)',
      transition: 'transform 180ms ease',
      opacity: 0.65,
    },
  },
  '& details[open] > summary::after': {
    transform: 'rotate(-135deg) translateY(-2px)',
  },
  '& ol': {
    m: 0,
    px: { xs: 2.25, sm: 2.75 },
    pl: { xs: 4.5, sm: 5 },
    py: 1.75,
    borderTop: 1,
    borderColor: 'divider',
    color: 'text.secondary',
  },
  '& li': { py: 0.4 },
  '& a': {
    color: 'text.primary',
    textDecoration: 'none',
    '&:hover': { textDecoration: 'underline', textUnderlineOffset: '3px' },
  },
} as const;
