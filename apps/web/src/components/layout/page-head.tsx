/** The head of a page (DEC-334): its title, in italics, centered over its introduction. */
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

type Properties = {
  title: string;
  /** `h2` in a window over a page, whose own title stays the `h1`; `p` for a rubric over the title of its page. */
  component?: 'h1' | 'h2' | 'p';
  children?: ReactNode;
};

export function PageHead({ title, component = 'h1', children }: Properties) {
  return (
    <Stack spacing={3} sx={{ alignItems: 'center', textAlign: 'center' }}>
      <Typography variant="h1" component={component} sx={{ width: '100%', fontStyle: 'italic' }}>
        {/* The space before a high mark of French never ends a line. */}
        {title.replaceAll(/ (?=[:?!;])/g, '\u{A0}')}
      </Typography>
      {children && (
        <Stack
          spacing={3}
          sx={{ color: 'text.secondary', textWrap: { sm: 'balance' }, '& p': { m: 0 } }}
        >
          {children}
        </Stack>
      )}
    </Stack>
  );
}
