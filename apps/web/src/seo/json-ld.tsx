/**
 * The structured data of a page (TAG-01, SEO-06), as JSON-LD. Its `<` are escaped, so that a text of the corpus can't
 * close the script.
 */
/** Serializes structured data safely for an inline `<script>` tag by escaping `<`. */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replaceAll('<', '\\u003c');
}

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
