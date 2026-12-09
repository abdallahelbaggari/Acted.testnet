import { json, upstream } from '../../server/wx.js';
export function onRequestGet({ request }) {
  const q = (new URL(request.url).searchParams.get('q') || '').trim();
  if (q.length < 2 || q.length > 80) return json({ error: 'bad_request' }, 400);
  return upstream('https://geocoding-api.open-meteo.com/v1/search?count=6&language=en&format=json&name=' + encodeURIComponent(q), 86400);
}
