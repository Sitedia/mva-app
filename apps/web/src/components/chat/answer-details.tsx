/**
 * DEC-238: one line of plain links under an answer of Léo: « Sécurité (n) · Sources (n) · Lire aussi (n) · Données
 * brutes ». Each opens a modal window (DetailsWindow, DEC-256: the page behind it inert, so that a click outside closes it without opening a
 * link); « Données brutes », for the administrator only, reads the raw knowledge of the question when it opens
 * (RawKnowledgeLink), in a window of the browser (`popover`).
 *
 * - Sécurité: the warnings of the rules in play, each with the link to the article that explains it (CONF-11).
 * - Sources (DEC-388): what the answer leans on outside the site, and nothing else; no link without one.
 * - Lire aussi: the pages of the site that the answer leans on.
 *
 * The texts of a line (a warning, a source, a testimony, a product) are also those of the panels of a page (page-panels).
 */
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Fragment, type ReactNode } from 'react';
import type { AnswerWarning, Shop } from '@mva/shared';
import { addressParts } from '@/articles/markdown/addresses';
import { relationOf } from '@/articles/shops';
import { warningPath } from '@/languages/language-paths';
import { requestMessages } from '@/messages/request';
import { DetailsWindow } from './details-window';
import { RawKnowledgeLink } from './raw-knowledge-link';

/** A testimony: its author, its text, the address of its source (null for the author), its caution (MD-15). */
export type Testimony = {
  author: string;
  content: string;
  url: string | null;
  caution?: { text: string; href: string } | null;
};

type Properties = {
  /** Unique in the page: the windows are named after it. */
  id: string;
  warnings: AnswerWarning[];
  /** CHAT-38: the references outside the site, as the corpus writes them (a text, an address). */
  sources: string[];
  /** The pages of the site that the answer leans on. */
  pages: { text: string; href: string }[];
  /** The question whose raw knowledge the administrator may read; none to hide « Données brutes ». */
  inspect?: string;
  /** LEGAL-01, DEC-241: the answer gives a legal information: its notice opens the window « Sécurité ». */
  legalNotice?: boolean;
};

export async function AnswerDetails({
  id,
  warnings,
  sources,
  pages,
  inspect,
  legalNotice = false,
}: Properties) {
  const messages = await requestMessages();
  const links: ReactNode[] = [];
  if (legalNotice || warnings.length > 0) {
    links.push(
      <DetailsWindow
        key="securite"
        id={`securite-${id}`}
        title={warnings.length > 0 ? messages.safety.title(warnings.length) : messages.safety.plain}
      >
        {legalNotice && (
          <Typography variant="body2">
            <strong>{messages.legalNotice.title}</strong> : {messages.legalNotice.text}
          </Typography>
        )}
        <Stack component="ul" spacing={1.5} sx={{ m: 0, pl: 2.5 }}>
          {warnings.map(warning => (
            <li key={warning.rule}>
              <WarningText warning={warning} />
            </li>
          ))}
        </Stack>
      </DetailsWindow>,
    );
  }
  if (sources.length > 0) {
    links.push(
      <DetailsWindow
        key="sources"
        id={`sources-${id}`}
        title={messages.answerDetails.sources(sources.length)}
      >
        <Lines>
          {sources.map(source => (
            <Typography
              component="li"
              key={source}
              variant="body2"
              sx={{ overflowWrap: 'anywhere' }}
            >
              <SourceText source={source} />
            </Typography>
          ))}
        </Lines>
      </DetailsWindow>,
    );
  }
  if (pages.length > 0) {
    links.push(
      <DetailsWindow
        key="lire-aussi"
        id={`lire-aussi-${id}`}
        title={messages.answerDetails.readMore(pages.length)}
      >
        <Lines>
          {pages.map(page => (
            <Typography component="li" key={page.href} variant="body2">
              <Link href={page.href}>{page.text}</Link>
            </Typography>
          ))}
        </Lines>
      </DetailsWindow>,
    );
  }
  const raw = inspect ? (
    <RawKnowledgeLink id={id} question={inspect} isAfter={links.length > 0} />
  ) : null;
  if (!raw && links.length === 0) return null;
  return (
    <Stack
      direction="row"
      sx={{ flexWrap: 'wrap', alignItems: 'center', columnGap: 1, rowGap: 0.5 }}
      data-mva-section="details"
    >
      {links.map((link, index) => (
        <Fragment key={index}>
          {index > 0 && (
            <Typography component="span" aria-hidden sx={{ color: 'text.secondary' }}>
              ·
            </Typography>
          )}
          {link}
        </Fragment>
      ))}
      {/* « Données brutes » brings its own dot: it shows on the device of the administrator only. */}
      {raw}
    </Stack>
  );
}

/** The lines of a window, one under the other. */
function Lines({ children }: { children: ReactNode }) {
  return (
    <Stack component="ul" spacing={1} sx={{ m: 0, pl: 2.5 }}>
      {children}
    </Stack>
  );
}

/** A source as the corpus writes it, its addresses as links that leave the site. */
export function SourceText({ source }: { source: string }) {
  return addressParts(source).map((part, index) =>
    part.url ? (
      <Link
        key={index}
        component="a"
        href={part.url}
        target="_blank"
        rel="nofollow noopener noreferrer"
      >
        {part.text}
      </Link>
    ) : (
      part.text
    ),
  );
}

/** AFF-01: a product, its link with the attributes of its shop. */
export function ProductLine({ name, href, shops }: { name: string; href: string; shops: Shop[] }) {
  const relation = relationOf(href, shops);
  return relation ? (
    <Link component="a" href={href} target="_blank" rel={relation}>
      {name}
    </Link>
  ) : (
    <Link href={href}>{name}</Link>
  );
}

/** CONF-11: the warning of a rule in play, with the link to the article that explains it. */
export async function WarningText({ warning }: { warning: AnswerWarning }) {
  const messages = await requestMessages();
  return (
    <>
      {warning.text}
      {warning.link && (
        <>
          {' '}
          <Link href={warningPath(warning.link)}>{messages.safety.more}</Link>
        </>
      )}
    </>
  );
}

/** A testimony whole, with the address of its source and its caution (MD-15). */
export async function TestimonyText({ testimony }: { testimony: Testimony }) {
  const messages = await requestMessages();
  return (
    <>
      <strong>{testimony.author}</strong> : {testimony.content}
      {testimony.url && (
        <>
          {' '}
          <Link
            component="a"
            href={testimony.url}
            target="_blank"
            rel="nofollow noopener noreferrer"
          >
            {messages.answerDetails.source}
          </Link>
        </>
      )}
      {testimony.caution && (
        <>
          {' '}
          <Link href={testimony.caution.href}>{testimony.caution.text}</Link>
        </>
      )}
    </>
  );
}
