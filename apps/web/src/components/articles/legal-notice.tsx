/**
 * The notice of every article and lesson, at the end of its text (LEGAL-01, DEC-198): written by an enthusiast, never a
 * reference. DEC-334: a plain text; the signature under the title already leads to the page of the author. A page in another language says that it is a translation.
 */
import Typography from '@mui/material/Typography';
import { requestMessages } from '@/messages/request';

export async function LegalNotice() {
  const { articleNotice: notice } = await requestMessages();
  return (
    <Typography
      component="aside"
      data-mva-section="mention"
      sx={{ fontSize: 13.5, lineHeight: 1.65, color: 'text.secondary' }}
    >
      {notice.title}. {notice.text}
      {notice.translated && <> {notice.translated}</>}
    </Typography>
  );
}
