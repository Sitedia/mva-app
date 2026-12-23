/** VIDEO-04, DEC-359, VIDEO-07, DEC-360: the moments, the structured data, and the moment online of a video. */
import { describe, expect, it } from 'vitest';
import { messagesOf } from '@/messages/all';
import { isUpcoming, isoDuration, momentOf, videoMomentUrl, videoPageObject } from './video-object';

const video = {
  id: 'q3rjOtfCtO4',
  date: '2026-12-20',
  publishedAt: '2026-12-20T17:00:00Z',
  duration: null,
};
const transcript = [
  { start: 0, title: 'La question', text: 'Bienvenue.' },
  { start: 65, title: 'Début du test', text: 'Allez, c’est parti.' },
  { start: 3725, title: 'Une heure plus tard', text: 'Toujours là.' },
];

describe('the page of a video (VIDEO-04)', () => {
  it('VIDEO-04: writes a moment as minutes and seconds, with the hours when there are some', () => {
    expect(momentOf(0)).toBe('0:00');
    expect(momentOf(65)).toBe('1:05');
    expect(momentOf(3725)).toBe('1:02:05');
    expect(videoMomentUrl('q3rjOtfCtO4', 65)).toBe(
      'https://www.youtube.com/watch?v=q3rjOtfCtO4&t=65s',
    );
  });

  it('VIDEO-04: the VideoObject carries the chapters as clips, each ending where the next starts, and the transcript', () => {
    const page = { title: 'Le test', description: 'Le test du CO2.' };
    const data = videoPageObject(video, page, transcript, 'https://example.org') as {
      hasPart: { name: string; startOffset: number; endOffset?: number; url: string }[];
      transcript: string;
      embedUrl: string;
    };
    expect(data.embedUrl).toBe('https://www.youtube-nocookie.com/embed/q3rjOtfCtO4');
    expect(data.hasPart).toEqual([
      {
        '@type': 'Clip',
        name: 'La question',
        startOffset: 0,
        endOffset: 65,
        url: 'https://www.youtube.com/watch?v=q3rjOtfCtO4&t=0s',
      },
      {
        '@type': 'Clip',
        name: 'Début du test',
        startOffset: 65,
        endOffset: 3725,
        url: 'https://www.youtube.com/watch?v=q3rjOtfCtO4&t=65s',
      },
      {
        '@type': 'Clip',
        name: 'Une heure plus tard',
        startOffset: 3725,
        url: 'https://www.youtube.com/watch?v=q3rjOtfCtO4&t=3725s',
      },
    ]);
    expect(data.transcript).toBe('Bienvenue.\n\nAllez, c’est parti.\n\nToujours là.');
  });

  it('VIDEO-09: with the length of the video, the last clip ends there and the VideoObject carries its duration', () => {
    const page = { title: 'Le test', description: 'Le test du CO2.' };
    const data = videoPageObject(
      { ...video, duration: 3800 },
      page,
      transcript,
      'https://example.org',
    ) as {
      hasPart: { startOffset: number; endOffset?: number }[];
      duration: string;
    };
    expect(data.hasPart.map(part => part.endOffset)).toEqual([65, 3725, 3800]);
    expect(data.duration).toBe('PT1H3M20S');
    expect(isoDuration(624)).toBe('PT10M24S');
    expect(isoDuration(3600)).toBe('PT1H');
    expect(isoDuration(45)).toBe('PT45S');
  });
});

describe('a video not public yet (VIDEO-07)', () => {
  it('VIDEO-07: is upcoming until the moment it goes public, never without that moment', () => {
    expect(isUpcoming(video, Date.parse('2026-12-20T16:59:59Z'))).toBe(true);
    expect(isUpcoming(video, Date.parse('2026-12-20T17:00:00Z'))).toBe(false);
    expect(isUpcoming({ ...video, publishedAt: null }, 0)).toBe(false);
  });

  it('VIDEO-07: says the moment in UTC in the language of the page', () => {
    expect(messagesOf('fr').article.videoUpcoming('2026-12-20T17:00:00Z')).toBe(
      'Vidéo en ligne le 20 décembre 2026 à 17:00 UTC',
    );
    expect(messagesOf('en').article.videoUpcoming('2026-12-20T17:00:00Z')).toBe(
      'Video online on 20 December 2026 at 17:00 UTC',
    );
  });
});
