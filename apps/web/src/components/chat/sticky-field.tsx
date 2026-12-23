'use client';
/**
 * DEC-235: the field of a page in conversation, fixed at the bottom of the screen over the text, as in the chat
 * interfaces (MessageField); under it, one short line that says who Léo is, with
 * the size of its knowledge (DEC-256); the notices go under the icons of the answer (AnswerNotice). While the answer is
 * written, the bar shimmers and says that Léo prepares it (DEC-271). DEC-281: `isInline` keeps it in the page, under
 * the text, as on the page of a conversation before its first message, where a reader who looks at the top of the
 * screen would not see it at the bottom.
 */
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { useMessages } from '@/messages/messages-provider';
import { localNumber } from './french-number';
import { useKnowledgeSize } from './knowledge-size';
import { MessageField, type MessageFieldProperties } from './message-field';

type Properties = Omit<MessageFieldProperties, 'id'> & { isInline?: boolean };

/**
 * The height kept free under the text, so that the fixed field never hides its end: the line about Léo takes two lines
 * on a phone (DEC-257).
 */
export const STICKY_FIELD_SPACE = { xs: 140, sm: 112 };

export function StickyField({
  draft,
  isSending,
  onSubmit,
  onChange,
  onKeyDown,
  isInline = false,
}: Properties) {
  const messages = useMessages();
  const locale = messages.site.locale;
  const size = useKnowledgeSize();
  const text = messages.stickyField;
  return (
    <Box
      sx={
        isInline
          ? // DEC-292: air under the field at the end of a page, before the footer.
            { pt: 1, pb: { xs: 4, md: 6 } }
          : {
              position: 'fixed',
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 'appBar',
              pt: 3,
              // More air under the field, and the gesture bar of the phones (safe area).
              pb: 'calc(12px + env(safe-area-inset-bottom))',
              // The text fades under the field instead of being cut.
              // DEC-241: the variable of the scheme of the page, so that the fade is dark in the dark scheme.
              background:
                'linear-gradient(to bottom, transparent, var(--mui-palette-background-default) 30%)',
            }
      }
    >
      {/* The container and the column of the text (DetailPage): the field has the width of the text, no more. */}
      <Container disableGutters={isInline}>
        <Box sx={{ maxWidth: 620, mx: 'auto' }}>
          <MessageField
            id="conversation-message"
            draft={draft}
            isSending={isSending}
            onSubmit={onSubmit}
            onChange={onChange}
            onKeyDown={onKeyDown}
          />
          <Typography
            variant="caption"
            component="p"
            sx={{ mt: 1, lineHeight: 1.4, color: 'text.secondary', textAlign: 'center' }}
          >
            {text.assistant} {text.specialty}
            {size &&
              ` · ${text.size(localNumber(size.concepts, locale), localNumber(size.relations, locale), localNumber(size.testimonies, locale))}`}
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}
