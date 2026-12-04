import { db } from '@/lib/db';
import { safe, json, fail, readJson } from '@/lib/http';
import { transactionError, validId } from '@/lib/validation';
import { getTransaction, replaceTransaction, removeTransaction } from '@/lib/repository';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NOT_FOUND = 'Операция не найдена.';

// В Next.js params — промис, id берётся из имени папки [id].
async function readId(context) {
  const { id } = await context.params;
  return validId(id) ? Number(id) : null;
}

// GET /api/transactions/:id — одна операция (для страницы /transaction/[id]).
export const GET = safe(async (request, context) => {
  const id = await readId(context);
  const transaction = id && getTransaction(id);
  if (!transaction) return fail(404, NOT_FOUND);
  return json(transaction);
});

// PUT /api/transactions/:id — обновить операцию.
export const PUT = safe(async (request, context) => {
  const id = await readId(context);
  if (!id || !getTransaction(id)) return fail(404, NOT_FOUND);
  const { body, error: parseError } = await readJson(request);
  if (parseError) return fail(400, parseError);
  const error = transactionError(body, db);
  if (error) return fail(400, error);
  return json(replaceTransaction(id, body));
});

// DELETE /api/transactions/:id — удалить операцию, несуществующий id — 404.
export const DELETE = safe(async (request, context) => {
  const id = await readId(context);
  if (!id || !removeTransaction(id)) return fail(404, NOT_FOUND);
  return new Response(null, { status: 204 });
});
