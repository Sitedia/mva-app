/** DEC-419: the table of the sizes, the same under the beds and in the drawer of each one. */
export const sizesTableSx = {
  '& th:first-of-type': { width: '55%' },
  '& th, & td': { fontSize: 15, verticalAlign: 'top', pl: 0, pr: 2 },
  '& tbody th': { fontWeight: 400, color: 'text.secondary' },
  '& thead th': { fontWeight: 500 },
} as const;
