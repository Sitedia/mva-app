/**
 * A message of the assistant in the conversation under an article (CONV-03, CONV-04, DEC-231), rendered on the server:
 * its text and its question, then the kits and the products that it puts forward, three at most (DEC-254), as the tiles of an
 * article (TILE-01, DEC-235), counted as `chat-selection` and `chat`; then the line « Sécurité · Sources · Lire aussi ·
 * Données brutes » (DEC-238, DEC-388) and the regulatory notice when it gives a legal information (LEGAL-01). DEC-359: then the video and the
 * photos of the author that show what it speaks of. No quote, no follow-up question: the page has its own.
 */
import Stack from '@mui/material/Stack';
import type { AskQuestionAnswer, ProductLinkItem, Shop } from '@mva/shared';
import { MarkdownContent } from '@/components/articles/markdown-content';
import { KitTile, ProductTile } from '@/components/articles/text-tile';
import { authorMessagesOf } from '@/messages/author';
import { requestLanguage } from '@/messages/request';
import { articlePath } from '@/navigation/paths';
import { AnswerDetails } from './answer-details';
import { AnswerMedia } from './answer-media';
import { splitQuestion } from './split-question';
import { WriteToAuthor } from './write-to-author';

// CONV-10: a card of the text, a link to a kit or a product alone on its line.
const CARD_LINE = /^\[[^\]]+\]\((?:kit|produit):([a-z0-9-]+)\)$/;

export async function ConversationAnswer({
  answer,
  shops,
  asked,
}: {
  answer: AskQuestionAnswer;
  shops: Shop[];
  /** The message of the reader, whose raw knowledge the administrator may read (DEC-238). */
  asked: string;
}) {
  const language = await requestLanguage();
  const { body, question } = splitQuestion(answer.answer);
  const kits = answer.selections.filter(kit => kit.url !== null);
  // DEC-254: a product of the answer, with its short name and its photo, and the kits of the answer that hold it.
  const products: ProductLinkItem[] = answer.products.map(product => ({
    ...product,
    selections: kits.filter(kit => kit.products.some(item => item.code === product.code)),
  }));
  // CONV-10: the cards stand where the text places them, as in an article; the ones it didn't place follow it.
  const placed = new Set(body.split('\n').map(line => CARD_LINE.exec(line.trim())?.[1]));
  return (
    <Stack spacing={2}>
      <MarkdownContent text={body} productLinks={products} tiles={{ articles: [], kits }} />
      {question && <MarkdownContent text={question} />}
      <Stack spacing={2} sx={{ '&:empty': { display: 'none' } }}>
        {kits
          .filter(kit => !placed.has(kit.code))
          .map(kit => (
            <KitTile key={kit.code} kit={kit} shops={shops} place="chat-selection" />
          ))}
        {products
          .filter(product => !placed.has(product.code))
          .map(product => (
            <ProductTile key={product.code} product={product} shops={shops} place="chat" />
          ))}
      </Stack>
      {answer.isUnanswered && (
        <WriteToAuthor question={asked} label={authorMessagesOf(language).writeToAuthor} />
      )}
      <AnswerMedia photos={answer.photos} videos={answer.videos} />
      {/* DEC-238, DEC-388: « Sécurité · Sources · Lire aussi · Données brutes ». */}
      <AnswerDetails
        id={answer.answerId}
        warnings={answer.warnings}
        sources={answer.externalSources}
        // DEC-242: the site publishes guides only, and a product leads to its shop.
        pages={answer.sources
          .filter(item => item.type === 'guide')
          .map(item => ({ text: item.title, href: articlePath(item.code) }))}
        inspect={asked}
        legalNotice={answer.legalNotice}
      />
    </Stack>
  );
}
