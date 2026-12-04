import { db } from '@/lib/db';
import { safe, json, fail, readJson } from '@/lib/http';
import { transactionError, filterError } from '@/lib/validation';
import { getTransactions, insertTransaction } from '@/lib/repository';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const FILTER_KEYS = ['type', 'category_id', 'from', 'to'];

// GET /api/transactions?type=&category_id=&from=&to= — фильтры из searchParams уходят в WHERE.
export const GET = safe(async request => {
  const { searchParams } = new URL(request.url);
  const filters = Object.fromEntries(
    FILTER_KEYS.filter(key => searchParams.has(key)).map(key => [key, searchParams.get(key)]),
  );
  const error = filterError(filters);
  if (error) return fail(400, error);
  return json(getTransactions(filters));
});

// POST /api/transactions — создать операцию.
export const POST = safe(async request => {
  const { body, error: parseError } = await readJson(request);
  if (parseError) return fail(400, parseError);
  const error = transactionError(body, db);
  if (error) return fail(400, error);
  return json(insertTransaction(body), 201);
});
