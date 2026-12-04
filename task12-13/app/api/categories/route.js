import { safe, json, fail, readJson } from '@/lib/http';
import { categoryError } from '@/lib/validation';
import { getCategories, categoryExists, insertCategory } from '@/lib/repository';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// GET /api/categories — все категории.
export const GET = safe(async () => json(getCategories()));

// POST /api/categories — создать категорию { name, type }.
export const POST = safe(async request => {
  const { body, error: parseError } = await readJson(request);
  if (parseError) return fail(400, parseError);
  const error = categoryError(body);
  if (error) return fail(400, error);
  const name = body.name.trim();
  if (categoryExists(name, body.type)) return fail(400, 'Такая категория уже существует.');
  return json(insertCategory(name, body.type), 201);
});
