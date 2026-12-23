'use client';
/**
 * DEC-235: the row of icons under an answer, as in the chat interfaces: copy the text and share
 * the page.
 */
import CheckIcon from '@mui/icons-material/Check';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import ShareIcon from '@mui/icons-material/ShareOutlined';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import { useState } from 'react';
import { capturePostHogEvent } from '@/analytics/posthog';
import { useMessages } from '@/messages/messages-provider';
import { shareLink } from '@/text/share-link';

type Properties = {
  /** The id of the element whose text « Copier » copies. */
  targetId: string;
  /** The title and the path of the page that « Partager » shares. */
  title: string;
  path: string;
};

export function AnswerActions({ targetId, title, path }: Properties) {
  const messages = useMessages();
  const text = messages.answerActions;
  const [isCopied, setCopied] = useState(false);

  async function copy(): Promise<void> {
    const content = document.querySelector(`#${targetId}`)?.textContent ?? '';
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function share(): Promise<void> {
    const url = new URL(path, globalThis.location.origin).href;
    // ANA-11: the referral step of the AARRR metrics, in PostHog when it runs.
    capturePostHogEvent('answer_shared', { path });
    await shareLink({ title, url });
  }

  return (
    <Stack direction="row" spacing={0.5} sx={{ color: 'text.secondary', ml: -1 }}>
      <Tooltip title={text.share}>
        <IconButton aria-label={text.share} color="inherit" onClick={() => void share()}>
          <ShareIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title={isCopied ? text.copied : text.copy}>
        <IconButton aria-label={text.copy} color="inherit" onClick={() => void copy()}>
          {isCopied ? <CheckIcon fontSize="small" /> : <ContentCopyIcon fontSize="small" />}
        </IconButton>
      </Tooltip>
    </Stack>
  );
}
