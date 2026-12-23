/**
 * DEC-264, PHOTO-01: the previous and the next page of an album, at the end of a road trip or under the story of a photo:
 * a link on each side.
 */
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';

export type NeighbourLink = { href: string; text: string };

export function Neighbours({
  label,
  previous,
  next,
}: {
  /** The name of the navigation, for a screen reader. */
  label: string;
  previous: NeighbourLink | null;
  next: NeighbourLink | null;
}) {
  if (!previous && !next) return null;
  return (
    <Stack
      component="nav"
      direction="row"
      spacing={3}
      aria-label={label}
      data-mva-section="parcours"
      sx={{ justifyContent: 'space-between' }}
    >
      {previous && (
        <Link href={previous.href} rel="prev" data-sheet="previous">
          {previous.text}
        </Link>
      )}
      {next && (
        <Link href={next.href} rel="next" data-sheet="next" sx={{ ml: 'auto', textAlign: 'right' }}>
          {next.text}
        </Link>
      )}
    </Stack>
  );
}
