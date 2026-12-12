// Walks a collection's cursor to the end and returns every record it matches.
//
// Screens here group, sort or count the whole set themselves (open vs past
// meals, calendar markers, "your reviews"), so they need all of it. A single
// read stops at 5,000 records without saying so; following the cursor is the
// only way to know the set was read to the end. Callers get the same records
// they got before, just complete.
export async function fetchAllPages(collection, query = {}, { sort = '-created_date', pageSize = 500 } = {}) {
  const records = [];
  let cursor = null;

  // Safety valve only: a runaway cursor can never loop forever.
  for (let walked = 0; walked < 200; walked++) {
    const page = await collection.filter(query, {
      sort,
      limit: pageSize,
      ...(cursor ? { cursor } : {}),
    });
    // A positional read answers with a plain array (no paging available).
    if (Array.isArray(page)) {
      records.push(...page);
      break;
    }
    records.push(...(page?.items || []));
    if (!page?.has_more || !page?.next_cursor) break;
    cursor = page.next_cursor;
  }

  return records;
}