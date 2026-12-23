/**
 * The actions of a detail page, under its photo (DEC-334): back to its list, then a chevron to the previous page and a
 * chevron to the next one, on its right (the sheets, the lessons, the road trips and the photos; decision of the author
 * of 2026-12-15, which takes away « Sauvegarder »). A chevron without a page, at an end, stays in its place, disabled; a
 * page without neighbours (a model of car) shows the button alone.
 */
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import { Icon } from '@/components/layout/icon';

/** A page around this one: its address, and the name of the chevron, said by a screen reader and shown on hover. */
export type NeighbourPage = { href: string; label: string };

type Properties = {
  back: { href: string; text: string };
  /** Absent: no chevrons at all. `null`: the chevron of an end of the list, disabled. */
  previous?: NeighbourPage | null;
  next?: NeighbourPage | null;
};

export function PageActions({ back, previous, next }: Properties) {
  const hasChevrons = previous !== undefined || next !== undefined;
  return (
    // The same space under them on every page: 48 px to what follows.
    // ANA-04: over the first heading, inside its chapter, but never a link of its text.
    <Stack
      data-mva-actions
      direction="row"
      sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 3 }}
    >
      <Button variant="outlined" href={back.href}>
        {back.text}
      </Button>
      {hasChevrons && <Chevron page={previous ?? null} icon="previous" />}
      {hasChevrons && <Chevron page={next ?? null} icon="next" />}
    </Stack>
  );
}

/** A chevron without an outline (decision of the author of 2026-12-15): its icon alone, in the color of the text. */
function Chevron({ page, icon }: { page: NeighbourPage | null; icon: 'previous' | 'next' }) {
  return page ? (
    <IconButton
      href={page.href}
      aria-label={page.label}
      title={page.label}
      // ANA-04: a chevron continues the reading, counted as the next step of the path.
      data-mva-continue="next-step"
      sx={{ color: 'text.primary' }}
    >
      <Icon name={icon} size={20} />
    </IconButton>
  ) : (
    <IconButton disabled aria-hidden tabIndex={-1}>
      <Icon name={icon} size={20} />
    </IconButton>
  );
}
