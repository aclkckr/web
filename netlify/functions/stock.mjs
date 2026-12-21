import { getStore } from '@netlify/blobs';

const ADMIN_USER = process.env.ADMIN_USER || 'adam.clickcar';
const ADMIN_PASS = process.env.ADMIN_PASS || 'Boobface0301';

export default async (req) => {
  const store = getStore('clickcar-data');

  // Public GET: returns live stocklist to all visitors
  if (req.method === 'GET') {
    const data = await store.get('stock', { type: 'json' });
    return new Response(JSON.stringify(data || []), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      },
    });
  }

  // Protected POST: saves edits from your Admin Portal
  if (req.method === 'POST') {
    let body;
    try {
      body = await req.json();
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid JSON' }), { status: 400 });
    }

    if (body.username !== ADMIN_USER || body.password !== ADMIN_PASS) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    if (!Array.isArray(body.stock)) {
      return new Response(JSON.stringify({ error: 'Invalid stock array' }), { status: 400 });
    }

    await store.setJSON('stock', body.stock);

    return new Response(JSON.stringify({ ok: true, count: body.stock.length }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return new Response('Method Not Allowed', { status: 405 });
};