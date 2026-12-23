/**
 * DEC-359: the video and the photos of the author that a message of Léo shows after its tiles. The video plays in its
 * facade (VIDEO-02) and its title leads to its page in the base, with its caution when it shows a practice not to
 * reproduce (VIDEO-05, VIDEO-06); each photo leads to its page (CHAT-32).
 */
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import type { AnswerVideo, ContentLanguage, PhotoItem } from '@mva/shared';
import { LoadingImage, THUMBNAIL_QUALITY } from '@/components/articles/loading-image';
import { VideoFacade } from '@/components/articles/video-facade';
import { readSheetSlugs } from '@/backend/translations';
import { sheetPath } from '@/languages/language-paths';
import { messagesOf } from '@/messages/all';
import { requestLanguage } from '@/messages/request';
import { documentPath, photoPagePath, photoPath } from '@/navigation/paths';

export async function AnswerMedia({
  photos,
  videos,
}: {
  photos: PhotoItem[];
  videos: AnswerVideo[];
}) {
  if (photos.length === 0 && videos.length === 0) return null;
  // Every language of the site is a full language (DEC-303): the language of the request is the one of the content.
  const language = (await requestLanguage()) as ContentLanguage;
  const messages = messagesOf(language);
  const slugs = await readSheetSlugs(language);
  return (
    <Stack spacing={2}>
      {videos.map(video => (
        <Stack key={video.code} spacing={1} data-mva-section="chat-video">
          <VideoFacade video={video.video} title={video.title} />
          <Link href={documentPath(video.code, language)}>{video.title}</Link>
          {video.caution && (
            <Link
              href={sheetPath(language, video.caution.article, slugs)}
              sx={{ fontSize: 14, color: 'text.secondary' }}
            >
              {messages.article.videoCaution(video.caution.subject)}
            </Link>
          )}
        </Stack>
      ))}
      {photos.length > 0 && (
        <Box
          data-mva-section="chat-photos"
          sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1 }}
        >
          {photos.map(photo => (
            <Link key={photo.name} href={photoPagePath(photo.name, language)}>
              <LoadingImage
                src={photoPath(photo.path)}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                sizes="(min-width: 660px) 300px, 50vw"
                quality={THUMBNAIL_QUALITY}
                style={{
                  width: '100%',
                  height: 'auto',
                  aspectRatio: '4 / 3',
                  objectFit: 'cover',
                  borderRadius: 4,
                }}
              />
            </Link>
          ))}
        </Box>
      )}
    </Stack>
  );
}
