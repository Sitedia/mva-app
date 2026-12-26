'use client';
/**
 * VIDEO-02, DEC-297: the YouTube video of a sheet or of a lesson, as a facade: its thumbnail, served by the site, and a
 * button; the player of `youtube-nocookie.com` loads only once the reader clicks, so that no script of another site
 * runs before (ANA rules of the site). VIDEO-07, DEC-360: until the moment the video goes public, the facade shows its
 * thumbnail with that moment in UTC instead of the button, and loads no player; it turns into the button by itself
 * at that moment, without a new publication. VIDEO-10, VIDEO-11: a video cited in the text of a chapter gives its own
 * player (`playerUrl`), and may start it without a click (`isStarted`).
 */
import PlayCircleIcon from '@mui/icons-material/PlayCircle';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import { useEffect, useState } from 'react';
import type { PageVideo } from '@mva/shared';
import { useMessages } from '@/messages/messages-provider';
import { isUpcoming, videoPlayerUrl, videoThumbnailPath } from './video-object';

const MAX_TIMER_MS = 2_000_000_000;

const frameSx = {
  position: 'relative',
  width: '100%',
  aspectRatio: '16 / 9',
  borderRadius: 1,
  overflow: 'hidden',
} as const;

export function VideoFacade({
  video,
  title,
  playerUrl = videoPlayerUrl(video.id),
  isStarted = false,
}: {
  video: Pick<PageVideo, 'id' | 'publishedAt'>;
  title: string;
  playerUrl?: string;
  isStarted?: boolean;
}) {
  const messages = useMessages();
  const [isClicked, setIsClicked] = useState(false);
  // The server renders the button; the browser, with its own clock, tells whether the video is public yet.
  const [isWaiting, setIsWaiting] = useState(false);
  useEffect(() => {
    if (!isUpcoming(video, Date.now()) || !video.publishedAt) return;
    setIsWaiting(true);
    const delay = Date.parse(video.publishedAt) - Date.now();
    // A timer longer than about 24 days fires at once in browsers: the reader reloads the page well before.
    if (delay > MAX_TIMER_MS) return;
    const timer = setTimeout(() => setIsWaiting(false), delay);
    return () => clearTimeout(timer);
  }, [video]);
  if (isClicked || isStarted) {
    return (
      <Box sx={frameSx} data-mva-section="video">
        <Box
          component="iframe"
          src={playerUrl}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
        />
      </Box>
    );
  }
  const thumbnail = (
    <Box
      component="img"
      src={videoThumbnailPath(video.id)}
      alt={title}
      loading="lazy"
      sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
    />
  );
  if (isWaiting && video.publishedAt) {
    return (
      <Box sx={{ ...frameSx, display: 'flex', alignItems: 'flex-end' }} data-mva-section="video">
        {thumbnail}
        <Box
          component="p"
          sx={{
            position: 'relative',
            m: 0,
            px: 2,
            py: 1,
            width: '100%',
            bgcolor: 'rgba(0, 0, 0, 0.7)',
            color: 'common.white',
            textAlign: 'center',
          }}
        >
          {messages.article.videoUpcoming(video.publishedAt)}
        </Box>
      </Box>
    );
  }
  return (
    <ButtonBase
      sx={frameSx}
      onClick={() => setIsClicked(true)}
      aria-label={messages.article.playVideo(title)}
      data-mva-section="video"
    >
      {thumbnail}
      <PlayCircleIcon
        sx={{ position: 'relative', fontSize: 72, color: 'common.white', opacity: 0.9 }}
      />
    </ButtonBase>
  );
}
