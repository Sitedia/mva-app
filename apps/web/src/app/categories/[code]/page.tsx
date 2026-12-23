/**
 * The former page of a category (`/categories/<code>`): it answers `308` to the list of the guides of the home page
 * filtered on the category (LIST-02), with its page, so that the links and the rank of the former URL are kept.
 */
import { permanentRedirect } from 'next/navigation';
import { categoryPath } from '@/navigation/paths';

type Properties = {
  params: Promise<{ code: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function CategoryPage({ params, searchParams }: Properties) {
  const { code } = await params;
  // DEC-244: the home page has no pagination and no category any more: the nearest stage of the path.
  await searchParams;
  permanentRedirect(categoryPath(code));
}
