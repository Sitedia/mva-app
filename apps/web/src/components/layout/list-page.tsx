/**
 * The one page of a list (LIST-01 to LIST-08, DEC-220, DEC-334): the numbered sheets, the cars, the showrooms,
 * the road trips, the lessons. Its title and its introduction, what comes before its items (a search), its filters, its
 * items in one column, the links of its pages, and what comes after. Without any item, it says so.
 */
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import { CardList } from '@/components/cards/card-list';
import type { CardItem } from '@/components/cards/content-card';
import { FilterTabs, type FilterTab } from '@/components/cards/filter-tabs';
import { ListPagination } from '@/components/cards/list-pagination';
import { JsonLd } from '@/seo/json-ld';
import { PageHead } from './page-head';

/** `intro`: DEC-448, the words of a section, over its items. */
export type ListSection = { id: string; title: string; intro?: ReactNode; items: CardItem[] };

type Properties = {
  title: string;
  intro?: ReactNode;
  before?: ReactNode;
  filters?: { label: string; tabs: FilterTab[] } | undefined;
  items: CardItem[];
  /** SEO-09: the items in titled sections, after `items` (the cars by brand), each its anchor and its `<h2>`. */
  sections?: ListSection[];
  empty: ReactNode;
  pagination?: { page: number; lastPage: number; path: string; byPath?: boolean };
  after?: ReactNode;
  structuredData?: object;
  /** The name and the slug of the page for the measure of the audience (ANA-03). */
  measure?: { page: string; slug: string };
};

export function ListPage({
  title,
  intro,
  before,
  filters,
  items,
  sections = [],
  empty,
  pagination,
  after,
  structuredData,
  measure,
}: Properties) {
  // The lines of text of the lessons are wider than the items with a photo.
  const allItems = [...items, ...sections.flatMap(section => section.items)];
  const hasPhotos = allItems.some(item => item.image);
  return (
    <Container
      component="main"
      {...(measure && { 'data-mva-page': measure.page, 'data-mva-slug': measure.slug })}
    >
      <Stack
        spacing={{ xs: 5, sm: 6 }}
        sx={{ width: '100%', maxWidth: hasPhotos ? 720 : 820, mx: 'auto', pt: { xs: 5, sm: 8 } }}
      >
        <PageHead title={title}>{intro}</PageHead>
        {before}
        {filters && filters.tabs.length > 1 && <FilterTabs {...filters} />}
        {allItems.length === 0 && empty && (
          <Typography component="div" sx={{ textAlign: 'center', color: 'text.secondary' }}>
            {empty}
          </Typography>
        )}
        {items.length > 0 && <CardList items={items} heading="h2" />}
        {sections.map(section => (
          <Stack
            key={section.id}
            component="section"
            id={section.id}
            data-mva-section={section.id}
            spacing={3}
          >
            <Typography variant="h2">{section.title}</Typography>
            {section.intro}
            <CardList items={section.items} heading="h3" />
          </Stack>
        ))}
        {pagination && <ListPagination {...pagination} />}
        {after}
      </Stack>
      {structuredData && <JsonLd data={structuredData} />}
    </Container>
  );
}
