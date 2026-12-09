export function json(data, status = 200, cache = 'no-store') {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cache } });
}
/* Fetch from Open-Meteo with edge caching. */
export async function upstream(url, ttl) {
  try {
    const r = await fetch(url, { cf: { cacheTtl: ttl, cacheEverything: true }, headers: { 'User-Agent': 'Acted (acted.pi)' } });
    if (!r.ok) return json({ error: 'upstream', status: r.status }, 502);
    return new Response(await r.text(), { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=' + Math.min(ttl, 600) } });
  } catch (e) {
    return json({ error: 'unavailable' }, 502);
  }
}
