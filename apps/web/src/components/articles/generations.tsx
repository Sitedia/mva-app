/**
 * CAR-01, DEC-410: the other generations of a model of car that have their sheet, one line under the actions of the page:
 * a reader who lands on the Duster 2 finds the 1 and the 3. In a language, only the translated sheets.
 */
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import type { VehicleFigures } from '@mva/shared';
import type { Messages } from '@/messages/fr';

type Generation = VehicleFigures['generations'][number];

export type GenerationLink = { href: string; text: string };

/** The links of the generations: `Citroën C3 (2002-2010)`, « Citroën C3 (depuis 2024) » for a model still made. */
export function generationLinks(
  generations: Generation[],
  hrefOf: (code: string) => string | undefined,
  messages: Messages['vehicles'],
): GenerationLink[] {
  const links: GenerationLink[] = [];
  for (const { code, name, from, to } of generations) {
    const href = hrefOf(code);
    const years = to === null ? messages.since(from) : `${from}-${to}`;
    if (href) links.push({ href, text: `${name} (${years})` });
  }
  return links;
}

export function Generations({ links, label }: { links: GenerationLink[]; label: string }) {
  if (links.length === 0) return null;
  return (
    <Typography component="nav" aria-label={label} variant="body2" sx={{ mb: 3 }}>
      {label}
      {links.map((link, index) => (
        <span key={link.href}>
          {index === 0 ? ' ' : ', '}
          <Link href={link.href} data-mva-continue="next-step" sx={{ whiteSpace: 'nowrap' }}>
            {link.text}
          </Link>
        </span>
      ))}
    </Typography>
  );
}
