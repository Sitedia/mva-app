'use client';
/**
 * The links of the pages of a list (LIST-01): real links, which work without JavaScript and pass their rank (SEO-05);
 * the first page is the path itself. `byPath`: the next pages are `<path>/page/<n>`, each its own canonical URL without a
 * query (DOC-10, SEO-03), instead of `?page=<n>`. A disabled arrow has no link: MUI gives it the page 0 or the page past
 * the last, which answer 404 (DEC-332).
 */
import Pagination from '@mui/material/Pagination';
import PaginationItem from '@mui/material/PaginationItem';
import Stack from '@mui/material/Stack';
import { useMessages } from '@/messages/messages-provider';

export function ListPagination({
  page,
  lastPage,
  path,
  byPath = false,
}: {
  page: number;
  lastPage: number;
  path: string;
  byPath?: boolean;
}) {
  const messages = useMessages();
  if (lastPage <= 1) return null;
  const separator = path.includes('?') ? '&' : '?';
  const next = byPath ? `${path}/page/` : `${path}${separator}page=`;
  const href = (target: number) => (target === 1 ? path : `${next}${target}`);
  return (
    <Stack component="nav" aria-label={messages.articles.pagination} sx={{ alignItems: 'center' }}>
      <Pagination
        page={page}
        count={lastPage}
        color="primary"
        renderItem={item => (
          <PaginationItem
            {...item}
            {...(item.page !== null && !item.disabled && { href: href(item.page) })}
            {...(item.type === 'previous' && { rel: 'prev' })}
            {...(item.type === 'next' && { rel: 'next' })}
          />
        )}
      />
    </Stack>
  );
}
