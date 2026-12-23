'use client';
/**
 * VIDEO-10, DEC-366: a YouTube video cited in the text of a chapter, by a link `video:<id>?t=<seconds>` alone on its
 * line: the facade of VIDEO-02, playing from its moment, and the words of the link as its caption, which say what the
 * video is and whose it is. A video of another channel, cited as a source: no structured data.
 * VIDEO-11, DEC-367: its player is muted and inline; the page warms the connection to it when it comes near, and, for a
 * reader who accepted the cookies, loads it by itself once half of it is in view, only once.
 */
import Box from '@mui/material/Box';
import { useEffect, useRef, useState } from 'react';
import { readConsent } from '@/analytics/consent';
import { localStorageOrNull } from '@/analytics/posthog';
import type { CitedVideo } from '@/articles/markdown/links';
import { shouldPlayOnArrival, warmPlayerConnection } from './inline-video';
import { VideoFacade } from './video-facade';
import { inlinePlayerUrl } from './video-object';

export function TextVideo({ video, caption }: { video: CitedVideo; caption: string }) {
  const figure = useRef<HTMLElement>(null);
  const [isStarted, setIsStarted] = useState(false);

  useEffect(() => {
    const element = figure.current;
    if (!element) return;
    const nearing = new IntersectionObserver(
      entries => {
        if (entries.every(entry => !entry.isIntersecting)) return;
        nearing.disconnect();
        warmPlayerConnection(document);
      },
      { rootMargin: '300px' },
    );
    // The consent is read when the video arrives: a reader may accept the cookies after the page opened.
    const arriving = new IntersectionObserver(
      entries => {
        if (entries.every(entry => !entry.isIntersecting)) return;
        const situation = {
          isAccepted: readConsent(localStorageOrNull(), Date.now())?.statistics === true,
          isReducedMotion: globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches,
        };
        if (!shouldPlayOnArrival(situation)) return;
        arriving.disconnect();
        setIsStarted(true);
      },
      { threshold: 0.5 },
    );
    nearing.observe(element);
    arriving.observe(element);
    return () => {
      nearing.disconnect();
      arriving.disconnect();
    };
  }, []);

  return (
    <Box ref={figure} component="figure" sx={{ mx: 0, my: 2 }}>
      <VideoFacade
        video={{ id: video.id, publishedAt: null }}
        title={caption}
        playerUrl={inlinePlayerUrl(video.id, video.start)}
        isStarted={isStarted}
      />
      <Box
        component="figcaption"
        sx={{ mt: 1, typography: 'body2', color: 'text.secondary', textAlign: 'center' }}
      >
        {caption}
      </Box>
    </Box>
  );
}
