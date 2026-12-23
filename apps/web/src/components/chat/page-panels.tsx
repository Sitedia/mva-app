/**
 * The folded panels under the text of a sheet or of a lesson (DEC-334): « Sécurité », the warnings of the rules in play
 * (CONF-11); « Témoignages », the testimonies of its topic (DEC-250), then the links to the pages that show more of them
 * (TESTI-15, DEC-324); « Sources », its outside sources (MD-13) and its products. Nothing when it has nothing to show.
 */
import Link from '@mui/material/Link';
import type { AnswerWarning, ProductLinkItem, Shop } from '@mva/shared';
import { Fold, FoldLine } from '@/components/layout/fold';
import { requestMessages } from '@/messages/request';
import {
  ProductLine,
  SourceText,
  TestimonyText,
  WarningText,
  type Testimony,
} from './answer-details';

/** The panel « Sources », which the small link « Source » of a testimony opens (SourceLink). */
export const SOURCES_ID = 'sources';

export async function SafetyPanel({ warnings }: { warnings: AnswerWarning[] }) {
  const messages = await requestMessages();
  if (warnings.length === 0) return null;
  return (
    <Fold
      title={messages.safety.plain}
      count={warnings.length}
      panel="safety"
      measure="safety"
      tone="warning"
    >
      {warnings.map(warning => (
        <FoldLine key={warning.rule}>
          <WarningText warning={warning} />
        </FoldLine>
      ))}
    </Fold>
  );
}

export async function TestimoniesPanel({
  testimonies,
  more = [],
}: {
  testimonies: Testimony[];
  /** The pages of /savoir that show more testimonies of the topic. */
  more?: { href: string; text: string }[];
}) {
  const messages = await requestMessages();
  if (testimonies.length === 0 && more.length === 0) return null;
  return (
    <Fold
      title={messages.answerDetails.testimonies}
      count={testimonies.length}
      panel="testimonies"
      measure="testimonies"
    >
      {testimonies.map(testimony => (
        <FoldLine key={testimony.content}>
          <TestimonyText testimony={testimony} />
        </FoldLine>
      ))}
      {more.map(link => (
        <FoldLine key={link.href}>
          <Link href={link.href}>{link.text}</Link>
        </FoldLine>
      ))}
    </Fold>
  );
}

export async function SourcesPanel({
  sources,
  products = [],
  shops,
}: {
  sources: string[];
  products?: Pick<ProductLinkItem, 'name' | 'url'>[];
  shops: Shop[];
}) {
  const messages = await requestMessages();
  const count = sources.length + products.length;
  if (count === 0) return null;
  return (
    <Fold
      title={messages.answerDetails.sourcesTitle}
      count={count}
      panel="sources"
      measure="sources"
      id={SOURCES_ID}
    >
      {sources.map(source => (
        <FoldLine key={source}>
          <SourceText source={source} />
        </FoldLine>
      ))}
      {products.map(product => (
        <FoldLine key={product.url}>
          <ProductLine name={product.name} href={product.url} shops={shops} />
        </FoldLine>
      ))}
    </Fold>
  );
}
