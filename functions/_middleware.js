async function safeEqual(a, b) {
  const enc = new TextEncoder();
  const ha = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(a)));
  const hb = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(b)));
  let diff = 0;
  for (let i = 0; i < ha.length; i++) diff |= ha[i] ^ hb[i];
  return diff === 0;
}

function unauthorized() {
  return new Response('Akses terbatas. Silakan login.', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Ruang Tumbuh", charset="UTF-8"',
      'Cache-Control': 'no-store'
    }
  });
}

export async function onRequest(context) {
  const expectedUser = context.env.AUTH_USER;
  const expectedPass = context.env.AUTH_PASS;

  if (!expectedUser || !expectedPass) {
    return new Response('Login belum dikonfigurasi (AUTH_USER / AUTH_PASS kosong).', {
      status: 500,
      headers: { 'Cache-Control': 'no-store' }
    });
  }

  const header = context.request.headers.get('Authorization') || '';
  if (!header.startsWith('Basic ')) return unauthorized();

  let decoded = '';
  try {
    const bytes = Uint8Array.from(atob(header.slice(6).trim()), c => c.charCodeAt(0));
    decoded = new TextDecoder().decode(bytes);
  } catch {
    return unauthorized();
  }

  const sep = decoded.indexOf(':');
  if (sep === -1) return unauthorized();

  const okUser = await safeEqual(decoded.slice(0, sep), expectedUser);
  const okPass = await safeEqual(decoded.slice(sep + 1), expectedPass);
  if (!okUser || !okPass) return unauthorized();

  return context.next();
}
