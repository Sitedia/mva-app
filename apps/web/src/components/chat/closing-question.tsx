'use client';
/**
 * CONV-08, DEC-237: the question that closes an answer, after its notice, and the replies that the reader may tap, each
 * sent at once (DEC-333). The replies show under the last answer only, while nothing is being sent.
 */
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { useMessages } from '@/messages/messages-provider';
import { QuestionBubble } from './bubbles';

type Properties = {
  question: string;
  replies: string[];
  isActive: boolean;
  onReply: (reply: string) => void;
};

export function ClosingQuestion({ question, replies, isActive, onReply }: Properties) {
  return (
    <Stack spacing={2}>
      <QuestionBubble question={question} />
      {isActive && replies.length > 0 && <Replies replies={replies} onReply={onReply} />}
    </Stack>
  );
}

/** The replies to tap, shared with the window of Léo. */
export function Replies({
  replies,
  onReply,
}: {
  replies: string[];
  onReply: (reply: string) => void;
}) {
  const messages = useMessages();
  return (
    <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
      {replies.map(reply => (
        <Button
          key={reply}
          variant="outlined"
          aria-label={messages.answerNotice.reply(reply)}
          onClick={() => onReply(reply)}
        >
          {reply}
        </Button>
      ))}
    </Stack>
  );
}
