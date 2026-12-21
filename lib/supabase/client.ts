import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

// Read every page, even if the server's row cap is lower than requested.
// Callers must use a deterministic order with a unique id as the final key.
export async function fetchAllRows<T>(
  fetchPage: (start: number, end: number) => PromiseLike<{
    data: T[] | null
    error: { message: string } | null
  }>
): Promise<{ data: T[] | null; error: { message: string } | null }> {
  const rows: T[] = []
  const pageSize = 500
  for (;;) {
    const result = await fetchPage(rows.length, rows.length + pageSize - 1)
    if (result.error) return { data: null, error: result.error }
    const page = result.data ?? []
    if (page.length === 0) return { data: rows, error: null }
    rows.push(...page)
  }
}
