'use client';
/**
 * DEC-238, DEC-241, INSPECT-01: « Données brutes », for the administrator: the link shows once the server has checked
 * that the session is the one of an administrator, and the backend serves the data to that session only. At its
 * opening, the window reads the knowledge that the retrieval finds for the question, as the chat reads it, lightly
 * laid out: the anchors and their scores, the edges walked, the chapters reranked, the communities; then the JSON.
 */
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useEffect, useState, type ReactNode } from 'react';
import type { RawKnowledge } from '@/backend/conversation';
import { isAdministrator, readRawKnowledge } from '@/chat/inspect-actions';
import { PlainAccordion } from '@/components/layout/plain-accordion';
import { useMessages } from '@/messages/messages-provider';

export function RawKnowledgeLink({
  id,
  question,
  isAfter,
}: {
  id: string;
  question: string;
  /** A link comes before it on the line: it shows its dot. */
  isAfter: boolean;
}) {
  const messages = useMessages();
  type State =
    | { kind: 'idle' }
    | { kind: 'loading' }
    | { kind: 'refused' }
    | { kind: 'read'; raw: RawKnowledge };
  const [isAdministrator, setAdministrator] = useState(false);
  const [state, setState] = useState<State>({ kind: 'idle' });
  const [isCopied, setCopied] = useState(false);
  // DEC-241: the cookie of the device of the administrator saves a call elsewhere; the server checks the session.
  useEffect(() => {
    if (!document.cookie.split('; ').includes('administrateur=1')) return;
    void isAdministratorOnce().then(setAdministrator);
  }, []);
  if (!isAdministrator) return null;
  const windowId = `brutes-${id}`;
  const text = messages.answerDetails;

  async function open(): Promise<void> {
    if (state.kind !== 'idle') return;
    setState({ kind: 'loading' });
    const result = await readRawKnowledge(question);
    setState(result.ok ? { kind: 'read', raw: result.raw } : { kind: 'refused' });
  }

  async function copy(raw: RawKnowledge): Promise<void> {
    await navigator.clipboard.writeText(JSON.stringify(raw, null, 2));
    setCopied(true);
  }

  return (
    <>
      {isAfter && (
        <Typography component="span" aria-hidden sx={{ color: 'text.secondary' }}>
          ·
        </Typography>
      )}
      <Link
        component="button"
        type="button"
        variant="body2"
        popoverTarget={windowId}
        onClick={() => void open()}
      >
        {text.raw}
      </Link>
      <Box id={windowId} popover="auto" role="dialog" aria-label={text.raw} sx={windowSx}>
        <Stack spacing={2}>
          <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="h3" component="h2">
              {text.raw}
            </Typography>
            <Link
              component="button"
              type="button"
              variant="body2"
              popoverTarget={windowId}
              popoverTargetAction="hide"
            >
              {text.close}
            </Link>
          </Stack>
          <Typography variant="body2">
            <strong>{text.rawQuestion} :</strong> {question}
          </Typography>
          {state.kind === 'loading' && <Typography variant="body2">{text.rawLoading}</Typography>}
          {state.kind === 'refused' && <Typography variant="body2">{text.rawRefused}</Typography>}
          {state.kind === 'read' && (
            <RawContent
              raw={state.raw}
              copyButton={
                <Button variant="outlined" onClick={() => void copy(state.raw)}>
                  {isCopied ? text.copied : text.copy}
                </Button>
              }
            />
          )}
        </Stack>
      </Box>
    </>
  );
}

// One check of the session for the whole page, whatever the number of answers.
let check: Promise<boolean> | undefined;
function isAdministratorOnce(): Promise<boolean> {
  check ??= isAdministrator();
  return check;
}

const windowSx = {
  width: 'min(92vw, 640px)',
  maxHeight: '85vh',
  overflowY: 'auto',
  border: 1,
  borderColor: 'divider',
  borderRadius: 1,
  bgcolor: 'background.paper',
  color: 'text.primary',
  p: 3,
  '&::backdrop': { backgroundColor: 'rgb(0 0 0 / 40%)' },
} as const;

const monoSx = { fontFamily: 'monospace', fontSize: 12, overflowWrap: 'anywhere' } as const;

function RawContent({ raw, copyButton }: { raw: RawKnowledge; copyButton: ReactNode }) {
  const messages = useMessages();
  const text = messages.answerDetails;
  const { knowledge } = raw;
  const scores = new Map(raw.anchorScores.map(anchor => [anchor.code, anchor.score]));
  return (
    <Stack spacing={2.5}>
      <Part title={`${text.anchors} (${knowledge.anchorNodes.length})`}>
        {knowledge.anchorNodes.map(node => (
          <Typography component="li" key={node.code} sx={monoSx}>
            {(scores.get(node.code) ?? 0).toFixed(3)} · {node.type} · {node.code} — {node.name}
          </Typography>
        ))}
      </Part>
      <Part title={`${text.edges} (${knowledge.traversedEdges.length})`}>
        {knowledge.traversedEdges.map((edge, index) => (
          <Typography component="li" key={index} sx={monoSx}>
            {edge.sourceCode} —{edge.relation}→ {edge.targetCode}
            {edge.description && ` : ${edge.description}`}
          </Typography>
        ))}
      </Part>
      <Part title={`${text.chapters} (${knowledge.rerankedChapters.length})`}>
        {knowledge.rerankedChapters.map((chapter, index) => (
          <Typography component="li" key={index} sx={monoSx}>
            {chapter.document} · {chapter.chapter} — {chapter.content.slice(0, 160)}
            {chapter.content.length > 160 ? '…' : ''}
          </Typography>
        ))}
      </Part>
      <Part title={`${text.communities} (${knowledge.communitySummaries.length})`}>
        {knowledge.communitySummaries.map(community => (
          <Typography component="li" key={community.id} sx={monoSx}>
            {community.id} — {community.name}
          </Typography>
        ))}
      </Part>
      <Stack direction="row">{copyButton}</Stack>
      <PlainAccordion title={<Typography sx={{ fontSize: 14 }}>{text.json}</Typography>}>
        <Box component="pre" sx={{ ...monoSx, whiteSpace: 'pre-wrap', m: 0 }}>
          {JSON.stringify(raw, null, 2)}
        </Box>
      </PlainAccordion>
    </Stack>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stack spacing={1}>
      <Typography sx={{ fontWeight: 600 }}>{title}</Typography>
      <Stack component="ul" spacing={0.75} sx={{ m: 0, pl: 2.5 }}>
        {children}
      </Stack>
    </Stack>
  );
}
