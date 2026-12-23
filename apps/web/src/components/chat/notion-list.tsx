'use client';
/**
 * METH-03: the names of the notions of a page, each a question to Léo: the first 20, then the others on a tap.
 * Every name is in the HTML of the server, the others hidden, so that the search engines read them all; each is a button,
 * never a link: nothing to follow, and no question to Léo from a robot (DEC-378).
 */
import Link from '@mui/material/Link';
import { useState } from 'react';
import { FoldLine } from '@/components/layout/fold';
import { useMessages } from '@/messages/messages-provider';
import { NotionQuestion } from './notion-question';

const SHOWN_NOTIONS = 20;

export function NotionList({ names }: { names: string[] }) {
  const { method: text } = useMessages();
  const [isWhole, setWhole] = useState(false);
  const isCut = !isWhole && names.length > SHOWN_NOTIONS;
  return (
    <>
      {names.map((name, index) => (
        <FoldLine key={name} isHidden={isCut && index >= SHOWN_NOTIONS}>
          <NotionQuestion name={name} question={text.askNotion(name)} />
        </FoldLine>
      ))}
      {isCut && (
        <li style={{ listStyle: 'none' }}>
          <Link
            component="button"
            type="button"
            onClick={() => setWhole(true)}
            sx={{ font: 'inherit' }}
          >
            {text.allNotions(names.length)}
          </Link>
        </li>
      )}
    </>
  );
}
