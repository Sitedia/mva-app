/** The items of a list, one under the other (LIST-01, DEC-334), each a link that works without JavaScript. */
import Stack from '@mui/material/Stack';
import { ContentCard, type CardItem } from './content-card';

export function CardList({
  items,
  heading = 'h3',
}: {
  items: CardItem[];
  /** DEC-282: `h2` directly under the `<h1>` of a page, `h3` inside a titled section. */
  heading?: 'h2' | 'h3';
}) {
  return (
    <Stack
      component="ul"
      spacing={0}
      sx={{
        m: 0,
        p: 0,
        listStyle: 'none',
        bgcolor: 'background.paper',
        border: 1,
        borderColor: 'divider',
        borderRadius: '18px',
        overflow: 'hidden',
        '& > li + li': { borderTop: 1, borderColor: 'divider' },
      }}
    >
      {items.map(item => (
        <li key={item.key} {...item.measure}>
          <ContentCard item={item} heading={heading} />
        </li>
      ))}
    </Stack>
  );
}
