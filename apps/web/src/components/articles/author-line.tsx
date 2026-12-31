/**
 * DEC-253, DEC-334: the signature of a sheet of the path, under its date: the photo of the author, then « Cédric,
 * concepteur de voitures aménagées », the first name linked to the page « Qui suis-je ? ». Two cells of the grid of the
 * metadata (`DetailPage`): the photo in the column of the icons, the text in the column of the texts.
 */
import Avatar from '@mui/material/Avatar';
import Link from '@mui/material/Link';
import Image from 'next/image';
import author from '../../../brand/author-portrait.webp';
import { staticPathOf } from '@/languages/language-paths';
import { requestLanguage, requestMessages } from '@/messages/request';

export async function AuthorLine() {
  const messages = await requestMessages();
  return (
    <>
      <Avatar sx={{ width: 32, height: 32 }}>
        <Image src={author} alt="" width={32} height={32} sizes="32px" />
      </Avatar>
      <span>
        <Link
          href={staticPathOf(await requestLanguage(), 'about')}
          color="text.primary"
          sx={{ fontWeight: 500 }}
        >
          {messages.site.author}
        </Link>
        , {messages.article.signature}
      </span>
    </>
  );
}
