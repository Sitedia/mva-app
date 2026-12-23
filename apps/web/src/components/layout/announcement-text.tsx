/**
 * The text of an announcement, rendered on the server (ANN-06, MD-01): its bold and its italic only; no raw HTML, no
 * link, no block, whatever the corpus sends.
 */
import Markdown from 'react-markdown';

export function AnnouncementText({ text }: { text: string }) {
  return (
    <Markdown allowedElements={['strong', 'em']} unwrapDisallowed skipHtml>
      {text}
    </Markdown>
  );
}
