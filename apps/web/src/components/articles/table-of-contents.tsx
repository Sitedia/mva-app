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
  borderTop: 1,
  borderBottom: 1,
  borderColor: 'divider',
  fontSize: 15,
  lineHeight: 1.5,
  '& summary': { py: 1.25, fontWeight: 500, cursor: 'pointer' },
  '& ol': { pb: 1.5 },
  '& a': { display: 'inline-block', py: 0.25, color: 'inherit' },
} as const;
