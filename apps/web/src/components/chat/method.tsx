/**
 * « Sources et méthode » (METH-01 to METH-04, DEC-375): over the panels of a page, how it was made, in a sentence whose
 * numbers are those of the lists that the page shows, then the review of the author when it took place; and the panel
 * « Méthode utilisée », the notions of the knowledge base that the page comes from, each a question to Léo.
 */
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import type { Language, PageMethod } from '@mva/shared';
import { Fold } from '@/components/layout/fold';
import { staticPathOf } from '@/languages/language-paths';
import { requestMessages } from '@/messages/request';
import { localDate } from '@/text/dates';
import type { MethodPageKind } from '@/text/method-sentence';
import type { Testimony } from './answer-details';
import { NotionList } from './notion-list';

type Properties = {
  page: MethodPageKind;
  language: Language;
  method: PageMethod | null;
  /** The testimonies and the sources of the panels of the page. */
  testimonies: Testimony[];
  sources: string[];
  reviewedOn: string | null;
  /** STUDY-02: the features noted in the video of a case study. */
  observations?: number | undefined;
};

export async function MethodText(properties: Properties) {
  const { page, language, method, testimonies, sources, reviewedOn, observations } = properties;
  if (!method) return null;
  const { method: text, site } = await requestMessages();
  const experiences = testimonies.filter(testimony => testimony.author === site.author).length;
  const about = staticPathOf(language, 'about');
  return (
    <Typography component="div" data-mva-section="methode" sx={methodSx}>
      {text.sentence(page, {
        notions: method.notions.length,
        experiences,
        testimonies: testimonies.length - experiences,
        measures: method.ownMeasures,
        sources: sources.length,
      })}{' '}
      {observations !== undefined && `${text.study(observations)} `}
      {text.written} (<Link href={about}>{text.link}</Link>).
      {reviewedOn && (
        <>
          {' '}
          {text.reviewedBy} <Link href={about}>{site.author}</Link>{' '}
          <time dateTime={reviewedOn}>{text.reviewedOn(localDate(reviewedOn, site.locale))}</time>.
        </>
      )}
    </Typography>
  );
}

export async function MethodPanel({ method }: { method: PageMethod | null }) {
  if (!method) return null;
  const { method: text } = await requestMessages();
  return (
    <Fold
      title={text.panel}
      count={method.notions.length}
      panel="method"
      measure="method"
      isOpenAtFirst
    >
      <Typography component="li" sx={introSx}>
        {text.panelIntro(method.notions.length)}
      </Typography>
      <NotionList names={method.notions} />
    </Fold>
  );
}

const introSx = { listStyle: 'none', fontSize: 14, color: 'text.secondary', mb: 1 } as const;
const methodSx = { fontSize: 13.5, lineHeight: 1.65, color: 'text.secondary' } as const;
