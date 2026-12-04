import { NextResponse } from 'next/server';

export const json = (data, status = 200) => NextResponse.json(data, { status });
export const fail = (status, error) => NextResponse.json({ error }, { status });

// Аналог функции safe из Express-версии: каждый обработчик в try/catch, при сбое — 500.
export function safe(handler) {
  return async (request, context) => {
    try {
      return await handler(request, context);
    } catch (error) {
      console.error('Ошибка обработки запроса:', error.message);
      return fail(500, 'Ошибка сервера при работе с базой данных.');
    }
  };
}

// Аналог express.json(): разбирает тело, на битый или слишком большой JSON — 400.
export async function readJson(request) {
  const text = await request.text();
  if (text.length > 100_000) return { error: 'Слишком большое JSON-тело запроса.' };
  try {
    return { body: JSON.parse(text) };
  } catch {
    return { error: 'Некорректное JSON-тело запроса.' };
  }
}
