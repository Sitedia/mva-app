/**
 * The one page of a detail (section 4.4, DEC-179, DEC-334): a sheet, the sheet of a car, a lesson, a road trip, a photo.
 * Its title in italics, centered, over its metadata on the left, its summary, its photo, its text, then what follows the
 * text, one under the other in one column of 620 px, the same space between all of them. The title and the photo make
 * the section `en-tete` of the measure of the audience (ANA-03).
 */
import ArticleOutlined from '@mui/icons-material/ArticleOutlined';
import CalendarTodayOutlined from '@mui/icons-material/CalendarTodayOutlined';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import { JsonLd } from '@/seo/json-ld';
import { FactsLine } from './facts-line';
import { PageHead } from './page-head';

type Properties = {
  /** The name and the slug of the page for the measure of the audience (ANA-03). */
  measure: { page: string; slug?: string };
  title: string;
  /** The grey line under the title, its parts apart by a dot. */
  meta?: ReactNode[];
  /** A second line: the sheet that a lesson deepens (DEC-287). */
  note?: ReactNode;
  /** The signature of a sheet of the path, its photo and its text (`AuthorLine`). */
  signature?: ReactNode;
  /** PAGE-13: the summary of a sheet, over its photo (`SummaryBox`). */
  summary?: ReactNode;
  photo?: ReactNode;
  /** PHOTO-03: the caption of a photo of the author, under it. */
  caption?: ReactNode;
  structuredData?: object;
  children: ReactNode;
};

export function DetailPage({
  measure,
  title,
  meta = [],
  note,
  signature,
  summary,
  photo,
  caption,
  structuredData,
  children,
}: Properties) {
  return (
    <Container
      component="main"
      data-mva-page={measure.page}
      {...(measure.slug && { 'data-mva-slug': measure.slug })}
    >
      <Stack spacing={3.5} sx={{ width: '100%', maxWidth: 660, mx: 'auto', pt: { xs: 4, sm: 7 } }}>
        <Stack component="header" data-mva-section="en-tete" spacing={3}>
          <PageHead title={title} />
          {meta.length > 0 && (
            <Box sx={metaSx}>
              <Box sx={leadSx}>
                <CalendarTodayOutlined sx={{ fontSize: 18 }} />
              </Box>
              <FactsLine parts={meta} />
              {note && (
                <>
                  <Box sx={leadSx}>
                    <ArticleOutlined sx={{ fontSize: 19 }} />
                  </Box>
                  <div>{note}</div>
                </>
              )}
              {signature}
            </Box>
          )}
        </Stack>
        {summary}
        {photo && (
          <Box component="figure" data-mva-section="en-tete" sx={figureSx}>
            {photo}
            {caption && (
              <Typography
                component="figcaption"
                variant="body2"
                sx={{ mt: 1, color: 'text.secondary' }}
              >
                {caption}
              </Typography>
            )}
          </Box>
        )}
        {children}
      </Stack>
      {structuredData && <JsonLd data={structuredData} />}
    </Container>
  );
}

/**
 * DEC-334: the metadata in two columns, on the left under the centered title: first, a column of 32 px for the icon of the date,
 * of the sheet, or the photo of the author; on the right, their texts, which start at the same place.
 */
const metaSx = {
  display: 'grid',
  gridTemplateColumns: '32px auto',
  justifyContent: 'start',
  columnGap: 1.25,
  rowGap: 1.25,
  alignItems: 'center',
  color: 'text.secondary',
  fontSize: 14,
  lineHeight: 1.6,
  pt: 2,
  pb: 1,
  borderTop: 1,
  borderColor: 'divider',
  '& a': { textDecoration: 'none' },
} as const;

/** The icon of a line of the metadata, centered in its column. */
const leadSx = { display: 'flex', justifyContent: 'center' } as const;

const figureSx = {
  m: 0,
  '& img': {
    width: '100%',
    aspectRatio: '16 / 9',
    objectFit: 'cover',
    borderRadius: '16px',
    outline: '1px solid color-mix(in srgb, var(--mui-palette-primary-main) 8%, transparent)',
    outlineOffset: '-1px',
    boxShadow:
      '0 14px 36px -18px color-mix(in srgb, var(--mui-palette-primary-main) 18%, transparent)',
  },
} as const;
