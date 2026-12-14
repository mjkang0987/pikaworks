export const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

function download(rows, time) {
  const lines = [['점검 시각 (한국)', '서비스', '주소', '응답', '응답 시간(ms)'],
    ...rows.map(row => [time, row.name, row.href, row.result, row.ms])];
  const csv = lines.map(line => line.map(value =>
    '"' + String(value ?? '').replaceAll('"', '""') + '"').join(',')).join('\r\n');
  return 'data:text/csv;charset=utf-8,' + encodeURIComponent('\uFEFF' + csv);
}

export function render(rows, links) {
  const time = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 19).replace('T', ' ');
  const normal = rows.filter(row => row.ok).length;
  const times = rows.map(row => row.ms).filter(ms => ms !== null).sort((a,b) => a-b);
  const middle = Math.floor(times.length / 2);
  const median = times.length ? Math.round((times[middle] + times[times.length - 1 - middle]) / 2) : '—';
  const sorted = [...rows].sort((a,b) => Number(a.ok) - Number(b.ok) || b.ms - a.ms);
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>피카웍스 · 서비스 점검</title>
${layout(false)}
<main><div class="heading"><div><h1>서비스 접속 현황</h1><p>${time} · 한국 시간</p></div>
<nav><a download="pikaworks-${time.slice(0,10)}.csv" href="${download(rows,time)}">CSV 저장</a><a href="/">다시 점검 ↻</a></nav></div>
<nav class="shortcuts" aria-label="서비스 관리자">
${links.map(({name,url}) => url
  ? `<a href="${escape(url)}" target="_blank" rel="noopener">${escape(name)} 관리 ↗</a>`
  : `<span>${escape(name)} <small>미연결</small></span>`).join('')}
<a href="/blog">블로그 관리 ↗</a></nav>
<div class="summary"><article><div class="ring" style="--share:${normal / rows.length * 100}%"><b>${Math.round(normal / rows.length * 100)}%</b></div>
<div>정상 응답<strong>${normal} / ${rows.length}</strong></div></article>
<article><div>확인 필요<strong>${rows.length - normal}곳</strong></div></article>
<article><div>응답 시간 중앙값<strong>${median} ms</strong></div></article></div>
<section><h2>서비스별 응답 시간</h2><p>확인이 필요한 주소부터 표시합니다. 서비스 이름을 누르면 해당 페이지가 열립니다.</p>
${sorted.map(row => `<div class="row">
<a href="${escape(row.href)}" target="_blank" rel="noopener">${escape(row.name)} ↗<small>${escape(new URL(row.href).hostname)}</small></a>
<span class="tag ${row.ok ? '' : 'bad'}">${row.ok ? '정상' : '확인'} · ${row.result}</span>
<div class="track"><i class="${row.ok ? '' : 'warn'}" style="width:${100 * row.ms / Math.max(1,...times)}%"></i></div>
<time>${row.ms === null ? '—' : row.ms + ' ms'}</time></div>`).join('')}
<p>Cloudflare에서 페이지 응답 헤더를 받을 때까지 측정합니다. HTTP 2xx는 정상으로 분류하며 6초가 지나면 점검을 중단합니다. 접근 차단도 확인 대상으로 표시됩니다.</p>
</section></main></body></html>`;
}

export function layout(blog) {
  return `<style>
*{box-sizing:border-box}body{margin:0;color:#182138;background:#f4f6fb;font:15px/1.5 system-ui,sans-serif}
header{background:#171b2c;color:white}main,header div{width:min(1060px,92%);margin:auto}
header div,.heading,.summary,article,nav{display:flex;align-items:center;gap:14px}
header div{height:66px}header img{height:22px}header span{border-left:1px solid #636879;padding-left:16px}
.heading{justify-content:space-between;margin:32px 0 20px;flex-wrap:wrap}h1,h2,p{margin:0}
h1{font-size:32px;letter-spacing:-1px}p,small{color:#56637a;font-size:14px}a{color:inherit;text-decoration:none}
nav a{border-radius:10px;background:white;border:1px solid #cad2e0;padding:10px 16px;font-weight:600}
nav a:last-child{background:#414edb;color:white}a:hover{text-decoration:underline}
.shortcuts{display:grid;grid-template-columns:repeat(auto-fit,minmax(178px,1fr));gap:8px;margin-bottom:18px}
.shortcuts a,.shortcuts span{padding:12px;border-radius:10px;font-size:14px;text-align:center}
.shortcuts span{border:1px dashed #bfc7db;color:#58627a}.shortcuts small{display:inline}
@media(max-width:440px){.shortcuts{grid-template-columns:1fr 1fr}.shortcuts a,.shortcuts span{padding:10px 3px;font-size:13px}}
.summary{display:grid;grid-template-columns:1.4fr 1fr 1fr}
article,section{background:white;padding:24px;border-radius:18px;border:1px solid #e1e6f0}
article{min-height:136px}article:first-child{background:#222947;color:white}strong{display:block;font-size:32px}
.ring{border-radius:50%;background:conic-gradient(#72e6cd var(--share),#ff987a 0);padding:10px}
.ring b{display:grid;place-items:center;width:66px;height:66px;border-radius:50%;background:#222947}
section{margin:20px 0 40px}h2{font-size:20px;margin-bottom:4px}
.row{display:grid;grid-template-columns:2fr 1fr 3fr 86px;align-items:center;gap:16px;border-top:1px solid #edf0f6;padding:14px 0}
.row a{font-weight:650;overflow-wrap:anywhere}small{display:block;font-weight:400;font-size:12px}
.tag{justify-self:start;background:#dcf8ee;color:#106350;padding:4px 10px;border-radius:7px;font-size:13px}
.bad{background:#ffebe4;color:#a43218}.track{background:#edf1fa;border-radius:6px;overflow:hidden}
i{display:block;height:12px;background:#6371ec;border-radius:6px}.warn{background:#eb744e}
time{text-align:right;font-variant-numeric:tabular-nums}section p{margin-bottom:18px}
@media(max-width:740px){
.summary{grid-template-columns:1fr 1fr;gap:10px}article:first-child{grid-column:1/-1}
article,section{padding:16px}article{min-height:92px}.row{grid-template-columns:1fr auto;gap:8px}
.tag{justify-self:end}h1{font-size:27px}.heading{margin-top:20px}strong{font-size:26px}}
header a:first-of-type{margin-left:auto}header a{color:#bcc3da;padding:8px 0}
header [aria-current=page]{color:white;border-bottom:2px solid #72e6cd}
@media(max-width:520px){header span{display:none}}
</style></head><body>
<header><div><img src="https://pikaworks.kr/logo.svg" alt="PIKAWORKS"><span>운영 관리</span>
<a href="/" aria-current="${blog ? 'false' : 'page'}">서비스</a>
<a href="/blog" aria-current="${blog ? 'page' : 'false'}">블로그</a></div></header>
`;
}
