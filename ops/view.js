// Hidden text tells screen readers the link opens a new window.
export const newTab = '<span aria-hidden="true">↗</span><span class="sr-only">(새 창)</span>';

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
<main class="wrap"><div class="heading"><div><h1 class="h1">서비스 접속 현황</h1><p class="text">${time} · 한국 시간</p></div>
<nav class="actions"><a class="link btn" download="pikaworks-${time.slice(0,10)}.csv" href="${download(rows,time)}">CSV 저장</a><a class="link btn" href="/">다시 점검 ↻</a></nav></div>
<nav class="shortcuts" aria-label="서비스 관리자">
${links.map(({name,url}) => url
  ? `<a class="link btn shortcut" href="${escape(url)}" target="_blank" rel="noopener">${escape(name)} 관리 ${newTab}</a>`
  : `<span class="shortcut shortcut-off">${escape(name)} <small class="sub">미연결</small></span>`).join('')}
<a class="link btn shortcut" href="/blog">블로그 관리 <span aria-hidden="true">↗</span></a></nav>
<div class="summary"><article class="card stat"><div class="ring" style="--share:${normal / rows.length * 100}%"><b class="ring-value">${Math.round(normal / rows.length * 100)}%</b></div>
<div>정상 응답<strong class="big">${normal} / ${rows.length}</strong></div></article>
<article class="card stat"><div>확인 필요<strong class="big">${rows.length - normal}곳</strong></div></article>
<article class="card stat"><div>응답 시간 중앙값<strong class="big">${median} ms</strong></div></article></div>
<section class="card panel"><h2 class="h2">서비스별 응답 시간</h2><p class="text note">확인이 필요한 주소부터 표시합니다. 서비스 이름을 누르면 해당 페이지가 열립니다.</p>
${sorted.map(row => `<div class="row">
<a class="link row-link" href="${escape(row.href)}" target="_blank" rel="noopener">${escape(row.name)} ${newTab}<small class="sub">${escape(new URL(row.href).hostname)}</small></a>
<span class="tag ${row.ok ? '' : 'bad'}">${row.ok ? '정상' : '확인'} · ${row.result}</span>
<div class="track"><i class="fill${row.ok ? '' : ' warn'}" style="width:${100 * row.ms / Math.max(1,...times)}%"></i></div>
<time class="ms">${row.ms === null ? '—' : row.ms + ' ms'}</time></div>`).join('')}
<p class="text note">Cloudflare에서 페이지 응답 헤더를 받을 때까지 측정합니다. HTTP 2xx는 정상으로 분류하며 6초가 지나면 점검을 중단합니다. 접근 차단도 확인 대상으로 표시됩니다.</p>
</section></main></body></html>`;
}

export function layout(blog) {
  return `<style>
.page{margin:0;color:#182138;background:#f4f6fb;font:15px/1.5 system-ui,sans-serif}
.top{background:#171b2c;color:white}.wrap{width:min(1060px,92%);margin:auto}
.top-inner,.heading,.summary,.stat,.actions,.shortcuts{display:flex;align-items:center;gap:14px}
.top-inner{height:66px}.logo{height:22px}.top-label{border-left:1px solid #636879;padding-left:16px}
.heading{justify-content:space-between;margin:32px 0 20px;flex-wrap:wrap}
.h1{margin:0;font-size:32px;letter-spacing:-1px}.text{margin:0;color:#56637a;font-size:14px}.link{color:inherit;text-decoration:none}
.btn{box-sizing:border-box;border-radius:10px;background:white;border:1px solid #cad2e0;padding:10px 16px;font-weight:600}
.btn:last-child{background:#414edb;color:white}.link:hover{text-decoration:underline}
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.shortcuts{display:grid;grid-template-columns:repeat(auto-fit,minmax(178px,1fr));gap:8px;margin-bottom:18px}
.shortcut{box-sizing:border-box;padding:12px;border-radius:10px;font-size:14px;text-align:center}
.shortcut-off{border:1px dashed #bfc7db;color:#58627a}
@media(max-width:440px){.shortcuts{grid-template-columns:1fr 1fr}.shortcut{padding:10px 3px;font-size:13px}}
.summary{display:grid;grid-template-columns:1.4fr 1fr 1fr}
.card{box-sizing:border-box;background:white;padding:24px;border-radius:18px;border:1px solid #e1e6f0}
.stat{min-height:136px}.stat:first-child{background:#222947;color:white}.big{display:block;font-size:32px}
.ring{border-radius:50%;background:conic-gradient(#72e6cd var(--share),#ff987a 0);padding:10px}
.ring-value{display:grid;place-items:center;width:66px;height:66px;border-radius:50%;background:#222947}
.panel{margin:20px 0 40px}.h2{margin:0 0 4px;font-size:20px}
.row{display:grid;grid-template-columns:2fr 1fr 3fr 86px;align-items:center;gap:16px;border-top:1px solid #edf0f6;padding:14px 0}
.row-link{font-weight:650;overflow-wrap:anywhere}.sub{display:block;color:#56637a;font-weight:400;font-size:12px}.shortcuts .sub{display:inline}
.tag{justify-self:start;background:#dcf8ee;color:#106350;padding:4px 10px;border-radius:7px;font-size:13px}
.bad{background:#ffebe4;color:#a43218}.track{background:#edf1fa;border-radius:6px;overflow:hidden}
.fill{display:block;height:12px;background:#6371ec;border-radius:6px}.warn{background:#eb744e}
.ms{text-align:right;font-variant-numeric:tabular-nums}.note{margin-bottom:18px}
@media(max-width:740px){
.summary{grid-template-columns:1fr 1fr;gap:10px}.stat:first-child{grid-column:1/-1}
.card{padding:16px}.stat{min-height:92px}.row{grid-template-columns:1fr auto;gap:8px}
.tag{justify-self:end}.h1{font-size:27px}.heading{margin-top:20px}.big{font-size:26px}}
.top-link:first-of-type{margin-left:auto}.top-link{color:#bcc3da;padding:8px 0}
.top-link[aria-current=page]{color:white;border-bottom:2px solid #72e6cd}
@media(max-width:520px){.top-label{display:none}}
</style></head><body class="page">
<header class="top"><div class="wrap top-inner"><img class="logo" src="https://pikaworks.kr/logo.svg" alt="PIKAWORKS"><span class="top-label">운영 관리</span>
<a class="link top-link" href="/" aria-current="${blog ? 'false' : 'page'}">서비스</a>
<a class="link top-link" href="/blog" aria-current="${blog ? 'page' : 'false'}">블로그</a></div></header>
`;
}
