/**
 * The text of an article (PUB-10): its chapters, each under its heading, in light Markdown; its quotes are in the panel
 * « Témoignages » under the text (DEC-250). Each chapter is the section `chapitre-<n>` of the measure of the audience
 * (ANA-03), numbered from `firstNumber`. DEC-334: the actions of the page stand over the first heading.
 */
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import type { ArticleChapter, ProductLinkItem, QuoteBlock } from '@mva/shared';
import { readSheetSlugs } from '@/backend/translations';
import { splitCaution } from '@/articles/markdown/caution';
import { ChapterChip } from '@/components/chat/chapter-chip';
import { sheetPath, staticPathOf } from '@/languages/language-paths';
import { contentLanguageOf } from '@/languages/languages';
import { requestLanguage, requestMessages } from '@/messages/request';
import { MarkdownText, type TextTiles } from './markdown-content';
import { articleSx, cautionSx } from './prose';
import { SourceLink } from './source-link';

type Properties = {
  chapters: ArticleChapter[];
  productLinks?: ProductLinkItem[];
  /** TILE-01: the articles and the kits of the tiles of its text. */
  tiles?: TextTiles;
  firstNumber?: number;
  /** The actions of the page: back to its list, and « Sauvegarder ». */
  actions?: ReactNode;
  /** VIDEO-02: what the page shows right after its first chapter (the video of the page). */
  afterFirstChapter?: ReactNode;
};

export function ArticleBody({
  chapters,
  productLinks = [],
  tiles,
  firstNumber = 1,
  actions,
  afterFirstChapter = null,
}: Properties) {
  return chapters.map((chapter, index) => {
    // PAGE-07: only the first chapter warns about the photo of the page; PAGE-10: any other warning is in the text.
    const { caution, rest } =
      index === 0 ? splitCaution(chapter.content) : { caution: null, rest: chapter.content };
    return (
      <Box
        component="section"
        key={chapter.id}
        data-mva-section={`chapitre-${firstNumber + index}`}
        sx={articleSx}
      >
        {index === 0 && actions}
        {caution && (
          <Box role="note" sx={cautionSx}>
            <MarkdownText text={caution} shiftHeadings={false} />
          </Box>
        )}
        <h2 id={chapter.id}>{chapter.title}</h2>
        <MarkdownText
          text={rest}
          shiftHeadings={false}
          productLinks={productLinks}
          {...(tiles && { tiles })}
        />
        {/* DEC-305: the question to Léo after the tiles that end the chapter. */}
        {chapter.chip && <ChapterChip question={chapter.chip} chapter={firstNumber + index} />}
        {index === 0 && afterFirstChapter}
      </Box>
    );
  });
}

/**
 * MD-11, MD-14: a testimony of a page of testimonies or of lived experiences. The lived experience of the author stays
 * in the first person, signed with his name; the testimony of another traveller names its author, and its small link
 * « Source » opens the sources of the page, where its address is. A testimony of a practice not to reproduce ends with
 * its caution, a link to the article that explains the risk (MD-15, DEC-157).
 */
export async function QuoteLine({ block, sourcesId }: { block: QuoteBlock; sourcesId: string }) {
  const messages = await requestMessages();
  if (block.type === 'experience') {
    return (
      <Typography variant="inherit">
        {block.text}{' '}
        <Link
          href={staticPathOf(await requestLanguage(), 'about')}
          underline="none"
          sx={signatureSx}
        >
          {messages.article.signedBy(messages.site.author)}
        </Link>
      </Typography>
    );
  }
  // DEC-303: the guide of the caution in the language of the page, when it has a translation.
  const language = contentLanguageOf(await requestLanguage());
  const slugs = await readSheetSlugs(language);
  return (
    <Typography variant="inherit">
      {block.content} <SourceLink target={sourcesId} />
      {block.caution && (
        <>
          {' '}
          <Link href={sheetPath(language, block.caution.slug, slugs)}>
            {messages.article.caution(block.caution.subject)}
          </Link>
        </>
      )}
    </Typography>
  );
}

const signatureSx = { fontSize: 14, color: 'text.secondary', whiteSpace: 'nowrap' } as const;
