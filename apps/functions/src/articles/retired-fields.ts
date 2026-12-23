/** DEC-391: the fields that no page read, still held by what was published before their withdrawal. */
const RETIRED_FIELDS = new Set([
  'articles',
  'essential',
  'farRelated',
  'featured',
  'followUps',
  'missingSources',
  'openerReply',
  'wallProducts',
  'wallSelections',
]);

/** A translation or a showroom as stored, without them: the answers are strict. */
export function withoutRetired<Stored extends object>(stored: Stored): Stored {
  return Object.fromEntries(
    Object.entries(stored).filter(([field]) => !RETIRED_FIELDS.has(field)),
  ) as Stored;
}
