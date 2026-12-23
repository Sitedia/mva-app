/**
 * The filters of a list (LIST-02, LIST-08, SECT-02, DEC-334): links on one line, the current one in the color of the
 * text; the line scrolls sideways on a phone. They work without JavaScript.
 */
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';

export type FilterTab = { label: string; href: string; current: boolean };

export function FilterTabs({ tabs, label }: { tabs: FilterTab[]; label: string }) {
  return (
    <Stack
      component="nav"
      aria-label={label}
      direction="row"
      spacing={3}
      sx={{ overflowX: 'auto', scrollbarWidth: 'none' }}
    >
      {tabs.map(tab => (
        <Link
          key={tab.href}
          href={tab.href}
          underline="none"
          {...(tab.current && { 'aria-current': 'page' })}
          sx={{
            py: 1,
            whiteSpace: 'nowrap',
            color: 'text.secondary',
            '&[aria-current]': { color: 'text.primary', fontWeight: 500 },
          }}
        >
          {tab.label}
        </Link>
      ))}
    </Stack>
  );
}
