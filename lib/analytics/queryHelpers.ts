import type { SupabaseClient } from "@supabase/supabase-js";

const DEFAULT_PAGE_SIZE = 1000;

/**
 * Fetches all matching rows from a Supabase query by paginating in 1,000-row chunks.
 * Prevents PostgREST's default 1,000-row limit from silently truncating analytics data.
 */
export async function fetchAllRows<T = any>(
  buildQuery: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: any }>,
  pageSize: number = DEFAULT_PAGE_SIZE
): Promise<{ data: T[]; error: any }> {
  const allRows: T[] = [];
  let offset = 0;

  while (true) {
    const { data, error } = await buildQuery(offset, offset + pageSize - 1);
    if (error) {
      return { data: allRows, error };
    }
    const batch = data || [];
    allRows.push(...batch);
    if (batch.length < pageSize) {
      break;
    }
    offset += pageSize;
  }

  return { data: allRows, error: null };
}

/**
 * Fetches exact independent view counts per invitation ID without any shared 1,000-row cap.
 */
export async function fetchExactViewCountsByInvitation(
  adminDb: SupabaseClient,
  inviteIds: string[]
): Promise<Record<string, number>> {
  const counts: Record<string, number> = {};
  if (inviteIds.length === 0) return counts;

  const results = await Promise.all(
    inviteIds.map(async (id) => {
      const { count, error } = await adminDb
        .from("invitation_views")
        .select("*", { count: "exact", head: true })
        .eq("invitation_id", id);
      return { id, count: error ? 0 : count ?? 0 };
    })
  );

  for (const { id, count } of results) {
    counts[id] = count;
  }
  return counts;
}
