import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPair, exportJWK, SignJWT } from 'jose';
import worker from './worker.js';
import { blogResponse } from './blog.js';
import { newTab, render } from './view.js';

const realFetch = globalThis.fetch;

const env = {
  OPS_ACCESS_TEAM: 'test.cloudflareaccess.com',
  OPS_ACCESS_AUD: 'test-app',
  OPS_ACCESS_EMAIL: 'owner@example.org',
  ADMIN_PATH_SWEEPEA: '/test',
  ADMIN_PATH_OBI: '//other.example.org',
};

test('both dashboards require the selected operator and app before fetching data', async t => {
  const {privateKey, publicKey} = await generateKeyPair('RS256');
  const key = await exportJWK(publicKey);
  let reads = 0;
  t.mock.method(globalThis, 'fetch', async url => {
    if (String(url).endsWith('/cdn-cgi/access/certs')) return Response.json({keys: [key]});
    reads++;
    if (String(url).endsWith('/search.json')) {
      return Response.json([
        {t: '서울 시황', u: '/seoul/', d: '2026.12.01', c: ['경제'], g: ['서울']},
        {t: '다른 글', u: '/other/', d: '2026.11.01', c: ['IT'], g: []},
      ]);
    }
    return new Response(null);
  });

  async function token(email, audience) {
    return new SignJWT({email, type: 'app'}).setProtectedHeader({alg: 'RS256'})
      .setIssuer('https://' + env.OPS_ACCESS_TEAM).setSubject('test').setAudience(audience)
      .setIssuedAt().setExpirationTime('2m').sign(privateKey);
  }
  function get(path, assertion) {
    const headers = assertion ? {'Cf-Access-Jwt-Assertion': assertion} : {};
    return worker.fetch(new Request('https://example.org' + path, {headers}), env);
  }
  const owner = await token(env.OPS_ACCESS_EMAIL, env.OPS_ACCESS_AUD);
  const other = await token('other@example.org', env.OPS_ACCESS_AUD);
  const wrongApp = await token(env.OPS_ACCESS_EMAIL, 'another-app');
  for (const path of ['/', '/blog', '/blog?export=csv']) {
    for (const assertion of [undefined, other, wrongApp]) {
      assert.equal((await get(path, assertion)).status, 403);
    }
  }
  assert.equal(reads, 0);
  const response = await get('/', owner);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('cache-control'), /no-store/);
  const html = await response.text();
  assert.match(html, /sweepea.co.kr\/test/);
  assert.doesNotMatch(html, /other.example.org/);
  assert.equal(html.match(/미연결/g).length, 3);
  for (const suffix of ['', '&export=csv']) {
    const blog = await get('/blog?month=2026.12&q=서울' + suffix, owner);
    const content = await blog.text();
    assert.match(content, /서울 시황/);
    assert.doesNotMatch(content, /다른 글/);
  }
});

const valid = {t: '서울 시황', u: '/seoul/', d: '2026.12.01', c: ['경제'], g: ['서울']};
async function blogPage(body, params = '') {
  globalThis.fetch = async () => body instanceof Error ? Promise.reject(body) : body;
  return blogResponse(new URLSearchParams(params), {});
}

test('malformed blog records are skipped and counted, not fatal', async t => {
  t.after(() => { globalThis.fetch = realFetch; });
  const records = [valid, null, 'text', {...valid, t: 1}, {...valid, d: ['2026.12.01']},
    {...valid, c: [123]}, {...valid, u: 'https://evil.example.org/'}, {...valid, t: '두 번째 글'}];
  const response = await blogPage(Response.json(records));
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /서울 시황/);
  assert.match(html, /두 번째 글/);
  assert.match(html, /형식 오류로 제외 6건/);
  assert.doesNotMatch(html, /evil\.example/);
  assert.doesNotMatch(await (await blogPage(Response.json([valid]))).text(), /형식 오류/);
});

test('blog index failures return 503', async t => {
  t.after(() => { globalThis.fetch = realFetch; });
  for (const body of [Response.json({posts: [valid]}), new Response('oops'),
    new Response(null, {status: 500}), new Error('offline')]) {
    assert.equal((await blogPage(body)).status, 503);
  }
});

test('new-window links announce it and pages use class selectors only', async t => {
  t.after(() => { globalThis.fetch = realFetch; });
  const status = render([{name: '피카웍스', href: 'https://pikaworks.kr/', ms: 10, result: '200', ok: true}],
    [{name: '스위피', url: 'https://sweepea.co.kr/admin'}, {name: '오벙잇', url: null}]);
  const blog = await (await blogPage(Response.json([valid]))).text();
  for (const html of [status, blog]) {
    const links = html.match(/<a [^>]*target="_blank"[^>]*>.*?<\/a>/gs);
    assert.ok(links.length > 1);
    for (const link of links) assert.ok(link.includes(newTab), link);
    assert.doesNotMatch(html.replaceAll('<span aria-hidden="true">↗</span>', ''), /↗/);
    for (const [, css] of html.matchAll(/<style>(.*?)<\/style>/gs)) {
      const selectors = css.replace(/@media[^{]*\{/g, '').match(/[^{}]+(?=\{)/g);
      for (const compound of selectors.flatMap(s => s.split(/[\s,>+~]+/)).filter(Boolean)) {
        assert.match(compound, /^\./, `태그 선택자: ${compound}`);
      }
    }
  }
});
