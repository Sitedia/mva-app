/**
 * The products, kits and safety warnings of a page in the language of its reader (TRANS-02, DEC-299): the glossary of
 * the language gives their names; what it doesn't name stays in French.
 */
import type {
  AnswerWarning,
  ProductLinkItem,
  SelectionItem,
  TranslationGlossary,
  TranslationItem,
} from '@mva/shared';

/** The slug of each translated sheet of a language, by the code of its French sheet. */
export function translatedSlugs(items: TranslationItem[], language: string): Map<string, string> {
  return new Map(
    items.filter(item => item.language === language).map(item => [item.source, item.code]),
  );
}

type NamedProduct = { code: string; label: string | null; phrase: string };

export function productInLanguage<Product extends NamedProduct>(
  product: Product,
  glossary: TranslationGlossary,
): Product {
  const translated = glossary.products.find(item => item.code === product.code);
  if (!translated) return product;
  return {
    ...product,
    label: translated.label ?? product.label,
    phrase: translated.phrase ?? product.phrase,
  };
}

export function selectionInLanguage(
  selection: SelectionItem,
  glossary: TranslationGlossary,
): SelectionItem {
  const name = glossary.selections.find(item => item.code === selection.code)?.name;
  return {
    ...selection,
    name: name ?? selection.name,
    products: selection.products.map(product => productInLanguage(product, glossary)),
  };
}

export function productLinkInLanguage(
  link: ProductLinkItem,
  glossary: TranslationGlossary,
): ProductLinkItem {
  return {
    ...productInLanguage(link, glossary),
    selections: link.selections.map(selection => selectionInLanguage(selection, glossary)),
  };
}

/**
 * TRANS-06: a warning in the language, its link to the translated sheet of its risk, or none when the article of the
 * risk exists in French only.
 */
export function warningInLanguage(
  warning: AnswerWarning,
  glossary: TranslationGlossary,
  slugs: Map<string, string>,
): AnswerWarning {
  const text = glossary.rules.find(rule => rule.code === warning.rule)?.warning ?? warning.text;
  const slug = warning.link ? slugs.get(warning.link.slice(1)) : undefined;
  return { ...warning, text, link: slug ? `/${glossary.language}/${slug}` : null };
}
