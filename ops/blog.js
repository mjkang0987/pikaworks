import { escape, layout, newTab } from './view.js';

const origin = 'https://blog.pikaworks.kr';

function normalize(post) {
  const url = new URL(post.u, origin);
  if (url.origin !== origin || typeof post.u !== 'string' || !post.u.startsWith('/') ||
      typeof post.d !== 'string' || !/^\d{4}\.\d{2}\.\d{2}$/.test(post.d) || typeof post.t !== 'string' ||
      !Array.isArray(post.g) || !Array.isArray(post.c) || typeof (post.c[0] ?? '') !== 'string') {
    throw Error('Invalid search record');
  }
  return {
    title: post.t, href: url.href, date: post.d, month: post.d.slice(0, 7),
    category: post.c[0] || '미분류', tags: post.g.join(' '),
  };
}

function countBy(posts, key) {
  const counts = new Map();
  for (const post of posts) counts.set(post[key], (counts.get(post[key]) || 0) + 1);
  return [...counts];
}

function cell(text) {
  const safe = /^\s*[=+@-]/.test(text) ? "'" + text : text;
  return '"' + safe.replaceAll('"', '""') + '"';
}

function csv(posts, headers) {
  const lines = posts.map(post =>
    [post.date, post.category, post.title, post.href, post.tags].map(cell).join(','));
  return new Response('\uFEFF발행일,카테고리,제목,주소,태그\r\n' + lines.join('\r\n'), {
    headers: {...headers, 'Content-Type': 'text/csv;charset=utf-8',
      'Content-Disposition': 'attachment; filename="pikaworks-blog.csv"'},
  });
}

export async function blogResponse(params, headers) {
  const posts = [];
  let skipped = 0;
  try {
    const result = await fetch(origin + '/search.json', {signal: AbortSignal.timeout(7000)});
    if (!result.ok) throw Error('Index unavailable');
    const records = await result.json();
    if (!Array.isArray(records)) throw Error('Index is not a list');
    // One malformed record should not hide the rest of the index.
    for (const record of records) {
      try { posts.push(normalize(record)); } catch { skipped++; }
    }
    posts.sort((a,b) => b.date.localeCompare(a.date));
  } catch {
    return new Response('블로그 검색 목록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.',
      {status: 503, headers: {...headers, 'Content-Type': 'text/plain;charset=utf-8'}});
  }
  const months = countBy(posts, 'month');
  const categories = countBy(posts, 'category').sort((a,b) => b[1] - a[1]);
  const month = params.get('month') || '';
  const category = params.get('category') || '';
  const query = (params.get('q') || '').trim().slice(0, 100);
  const filtered = posts.filter(post => (!month || month === post.month) &&
    (!category || category === post.category) &&
    (post.title + ' ' + post.tags).toLowerCase().includes(query.toLowerCase()));
  if (params.get('export') === 'csv') return csv(filtered, headers);

  function link(key, value) {
    const next = new URLSearchParams({month, category, q: query});
    next.set(key, value);
    return '/blog?' + escape(next.toString());
  }

  const pageSize = 20;
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const requested = Number(params.get('page'));
  const page = Number.isSafeInteger(requested) && requested > 0 ? Math.min(requested, pages) : 1;
  const offset = (page - 1) * pageSize;
  const visible = filtered.slice(offset, offset + pageSize);

  function pagination() {
    if (pages === 1) return '';
    const first = Math.max(1, Math.min(page - 2, pages - 4));
    const items = [];
    function add(target, label) {
      const href = link('page', target) + '#posts';
      items.push(`<a class="page-link" href="${href}" aria-label="${typeof label === 'string' ? label + ' 페이지' : target + '페이지'}">${label}</a>`);
    }
    if (page > 1) add(page - 1, '이전');
    for (let n = first; n <= Math.min(first + 4, pages); n++) {
      if (n === page) items.push(`<strong class="page-current" aria-current="page">${n}</strong>`);
      else add(n, n);
    }
    if (page < pages) add(page + 1, '다음');
    return `<nav class="pages" aria-label="글 목록 페이지">${items.join('')}</nav>`;
  }
  const pager = pagination();

  function chart(entries, key, selected) {
    const peak = Math.max(1, ...entries.map(([, n]) => n));
    return entries.map(([label, n]) => {
      const share = (n / posts.length * 100).toFixed(1);
      return `<a class="link bar" aria-current="${selected === label}" href="${link(key, selected === label ? '' : label)}">
        <span>${escape(label)}</span><div class="track"><i class="fill" style="width:${100*n/peak}%"></i></div>
        <b>${n}건${key === 'category' ? ' · ' + share + '%' : ''}</b></a>`;
    }).join('');
  }

  const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>블로그 발행 현황 · 피카웍스</title>
<style>
.charts{display:grid;grid-template-columns:1.3fr 1fr;gap:16px}
.charts .panel{margin:0}
.bar,.post{display:grid;align-items:center;grid-template-columns:74px 1fr auto;gap:12px;padding:9px 4px;font-size:14px}
.bar[aria-current=true],.bar:hover,.post:hover{background:#eef1ff;color:#333dc4}
.charts .panel:last-child .fill{background:#148572}
.post{grid-template-columns:96px 70px 1fr;border-top:1px solid #edf0f6;padding-block:14px}
.post-cat{color:#3f4cbc}.post-title{overflow-wrap:anywhere}
.pages{display:flex;align-items:center;justify-content:center;gap:4px;flex-wrap:wrap;margin-block:12px}
.page-link,.page-current{box-sizing:border-box;display:grid;place-items:center;min-width:34px;min-height:40px;padding:4px 6px;border:0;border-radius:8px;background:white;color:#344261;font-size:14px;text-decoration:none}
.page-link{font-weight:600}.page-current{background:#414edb;color:white}
.page-link:hover{background:#eef1ff;text-decoration:underline}
.search{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0}
.field{box-sizing:border-box;font:inherit;color:inherit;padding:9px 12px;border-radius:8px;border:1px solid #cad2e0}
.field-input{min-width:0;flex:1}.field-button{cursor:pointer;background:#222947;color:white}
@media(max-width:740px){.charts{grid-template-columns:1fr}.post{grid-template-columns:96px auto}.post-title{grid-column:1/-1}.field-input{flex-basis:100%}}
</style>${layout(true)}
<main class="wrap"><div class="heading"><div><h1 class="h1">블로그 발행 현황</h1><p class="text">한국어 검색 목록 기준 · 첫 번째 카테고리로 집계${skipped ? ` · 형식 오류로 제외 ${skipped}건` : ''}</p></div>
<nav class="actions"><a class="link btn" href="${origin}/" target="_blank" rel="noopener">블로그 열기 ${newTab}</a><a class="link btn" href="${link('export','csv')}">검색 결과 CSV</a></nav></div>
<div class="charts"><section class="card panel"><h2 class="h2">월별 발행량 · 총 ${posts.length}건</h2>${chart(months,'month',month)}</section>
<section class="card panel"><h2 class="h2">카테고리 비중</h2>${chart(categories,'category',category)}
<p class="text note">최근 발행일 · ${posts[0]?.date || '—'}</p></section></div>
<section class="card panel" id="posts" tabindex="-1"><h2 class="h2">글 목록 · ${filtered.length}건</h2>
${pages > 1 ? `<p class="text note">${offset + 1}–${offset + visible.length}번째 글 · ${page} / ${pages}페이지</p>` : ''}
<form class="search" action="/blog#posts"><input type="hidden" name="month" value="${escape(month)}"><input type="hidden" name="category" value="${escape(category)}">
<input class="field field-input" type="search" name="q" aria-label="제목 또는 태그" placeholder="제목 또는 태그 검색" maxlength="100" value="${escape(query)}">
<button class="field field-button">검색</button><a class="link field" href="/blog">초기화</a></form>
${pager}
${visible.map(post => `<a class="link post" href="${escape(post.href)}" target="_blank" rel="noopener">
<small class="sub">${post.date}</small><span class="post-cat">${escape(post.category)}</span><b class="post-title">${escape(post.title)} ${newTab}</b></a>`).join('') || '<p class="text note">조건에 맞는 글이 없습니다.</p>'}
${pager}
</section></main></body></html>`;
  return new Response(html, {headers: {...headers, 'Content-Type': 'text/html;charset=utf-8'}});
}
