import { blogResponse } from './blog.js';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { PRODUCTS } from '../app/data/products.js';
import { render } from './view.js';

const sites = [{ name: '피카웍스', href: 'https://pikaworks.kr/' }, ...PRODUCTS];
const headers = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "default-src 'none'; img-src https://pikaworks.kr; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
};

const keySets = new Map();
export async function authorized(request, env) {
  const team = env.OPS_ACCESS_TEAM?.trim();
  const audience = env.OPS_ACCESS_AUD?.trim();
  const email = env.OPS_ACCESS_EMAIL?.trim().toLowerCase();
  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token || !email || !audience || !/^[a-z0-9-]+\.cloudflareaccess\.com$/.test(team)) return false;
  const issuer = 'https://' + team;
  if (!keySets.has(issuer)) {
    keySets.set(issuer, createRemoteJWKSet(new URL('/cdn-cgi/access/certs', issuer)));
  }
  try {
    const {payload} = await jwtVerify(token, keySets.get(issuer), {
      issuer, audience, algorithms: ['RS256'], requiredClaims: ['exp', 'iat', 'sub', 'email'],
    });
    return payload.type === 'app' && payload.email.toLowerCase() === email;
  } catch {
    return false;
  }
}

async function check({name, href}) {
  const start = Date.now();
  const signal = AbortSignal.timeout(6000);
  try {
    const response = await fetch(href, {signal, cache: 'no-store'});
    const ms = Date.now() - start;
    await response.body?.cancel();
    return {name, href, ms, result: String(response.status), ok: response.ok};
  } catch {
    return {name, href, ms: null, result: signal.aborted ? '시간 초과' : '연결 실패', ok: false};
  }
}

export async function measure() {
  const rows = [];
  // Stay below the per-invocation concurrent connection limit.
  for (let i = 0; i < sites.length; i += 5) {
    rows.push(...await Promise.all(sites.slice(i, i + 5).map(check)));
  }
  return rows;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!['/', '/blog'].includes(url.pathname)) return new Response(null, {status: 404, headers});
    if (!await authorized(request, env)) return new Response('운영자 인증이 필요합니다.', {status: 403, headers});
    if (request.method !== 'GET') return new Response(null, {status: 405, headers});
    if (url.pathname === '/blog') return blogResponse(url.searchParams, headers);
    const rows = await measure();
    const links = PRODUCTS.flatMap(({slug, name, href}) => {
      const key = 'ADMIN_PATH_' + slug.toUpperCase();
      const path = env[key]?.trim();
      if (!['sweepea', 'okche', 'obi', 'daichuu'].includes(slug)) return [];
      const valid = /^\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*\/?$/.test(path);
      return [{name, url: valid ? new URL(path, href).href : null}];
    });
    return new Response(render(rows, links), {headers: {...headers, 'Content-Type': 'text/html; charset=utf-8'}});
  },
};
