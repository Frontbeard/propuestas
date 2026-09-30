// Recibe la aceptación de una propuesta y la manda por mail a Hako Studio.
// El destino y el token de prueba viven en variables de entorno de Vercel.
const LIMIT = 200;
const clean = (v) => String(v == null ? '' : v).replace(/[\r\n]+/g, ' ').slice(0, LIMIT);

async function send(to, fields, png) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.append(k, v);
  if (png) fd.append('attachment', new Blob([png], { type: 'image/png' }), 'firma.png');
  const r = await fetch('https://formsubmit.co/ajax/' + encodeURIComponent(to), {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      Origin: 'https://propuestas.frontbeard.xyz',
      Referer: 'https://propuestas.frontbeard.xyz/',
    },
    body: fd,
  });
  const raw = await r.text();
  let j = {};
  try { j = JSON.parse(raw); } catch {}
  const ok = r.ok && String(j.success) !== 'false';
  if (!ok) console.error('formsubmit', r.status, raw.slice(0, 300));
  return { ok, status: r.status, message: j.message || raw.slice(0, 160) };
}

module.exports = async (req, res) => {
  const to = process.env.FIRMA_EMAIL;
  if (!to) return res.status(500).json({ ok: false, error: 'sin_destino' });

  // Mail de prueba para activar el envío: GET /api/firma?probe=TOKEN
  if (req.method === 'GET') {
    if (!process.env.FIRMA_PROBE || req.query.probe !== process.env.FIRMA_PROBE) {
      return res.status(404).json({ ok: false });
    }
    const out = await send(to, {
      _subject: 'Prueba: avisos de firma de propuestas',
      _template: 'table',
      _captcha: 'false',
      Mensaje: 'Si ves este mail, los avisos de firma de propuestas.frontbeard.xyz ya funcionan.',
    });
    return res.status(out.ok ? 200 : 502).json(out);
  }

  if (req.method !== 'POST') return res.status(405).json({ ok: false });

  let b = req.body || {};
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  if (b.hp) return res.status(200).json({ ok: true }); // trampa para bots
  if (!clean(b.nombre)) return res.status(400).json({ ok: false, error: 'falta_nombre' });

  let png = null;
  const f = String(b.firma || '');
  if (f.startsWith('data:image/png;base64,') && f.length < 1500000) {
    png = Buffer.from(f.slice('data:image/png;base64,'.length), 'base64');
  }

  const out = await send(to, {
    _subject: 'Firmada: ' + clean(b.propuesta) + ' — ' + clean(b.nombre),
    _template: 'table',
    _captcha: 'false',
    Propuesta: clean(b.propuesta),
    Monto: clean(b.monto),
    Nombre: clean(b.nombre),
    Cargo: clean(b.cargo),
    'DNI o CUIT': clean(b.doc),
    Fecha: clean(b.fecha),
    Hora: clean(b.hora),
    Pagina: clean(b.pagina),
    'Firma adjunta': png ? 'Sí, firma.png' : 'No',
  }, png);
  return res.status(out.ok ? 200 : 502).json({ ok: out.ok });
};
