import { json } from '../../server/wx.js';
/* Approximate location from the network (city level), used when device location is unavailable. */
export function onRequestGet({ request }) {
  const cf = request.cf || {};
  const lat = parseFloat(cf.latitude), lon = parseFloat(cf.longitude);
  if (!isFinite(lat) || !isFinite(lon)) return json({ ok: false });
  return json({ ok: true, city: cf.city || '', region: cf.region || '', country: cf.country || '', lat, lon });
}
