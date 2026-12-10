// 빌드 시점에 blog feed를 읽어 정적 HTML로 렌더링하는 서버 컴포넌트.
// 브라우저 JS에 의존하지 않으므로 크롤러·no-JS 환경에서도 최신 글이 보인다.
// feed를 가져오지 못하면 빌드를 깨지 않고 "최신 글 없음" fallback을 보여준다.

const FEED_URL = 'https://blog.pikaworks.kr/feed.xml';
const BLOG_URL = 'https://blog.pikaworks.kr';

// 블로그가 KST 기준이므로 빌드 머신의 타임존과 무관하게 KST 날짜로 표시한다.
function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .format(d)
    .replace(/\. /g, '.')
    .replace(/\.$/, '');
}

function decodeText(s) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .trim();
}

function parseFeed(xml) {
  const posts = [];
  const entryRe = /<entry[\s>]([\s\S]*?)<\/entry>/g;
  let m;
  while ((m = entryRe.exec(xml)) && posts.length < 3) {
    const body = m[1];
    const title = decodeText(body.match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1] ?? '');
    const url = body.match(/<link\b[^>]*href="([^"]+)"/)?.[1] ?? BLOG_URL;
    const date =
      body.match(/<published[^>]*>([\s\S]*?)<\/published>/)?.[1] ??
      body.match(/<updated[^>]*>([\s\S]*?)<\/updated>/)?.[1] ??
      '';
    if (title) posts.push({ title, url, date: date.trim() });
  }
  return posts;
}

async function fetchPosts() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    let res;
    try {
      res = await fetch(FEED_URL, { signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
    if (!res.ok) return null;
    const xml = await res.text();
    const posts = parseFeed(xml);
    return posts.length ? posts : null;
  } catch {
    return null;
  }
}

export default async function LatestPosts() {
  const posts = await fetchPosts();

  // feed 실패 시 fallback — 빌드는 계속 진행된다.
  if (!posts) {
    return (
      <p className="text-sm text-muted">
        최신 글 없음.{' '}
        <a
          href={BLOG_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm font-semibold text-brand transition-colors hover:text-brand-strong"
        >
          블로그에서 최신 글 보기
          <span aria-hidden>↗</span>
        </a>
      </p>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {posts.map((p) => (
        <li key={p.url}>
          <a
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex h-full flex-col justify-between gap-3 rounded-[var(--radius-card)] border border-border bg-white p-4 transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-20px_rgba(138,86,11,0.3)]"
          >
            <span className="line-clamp-2 text-sm font-semibold leading-snug text-ink transition-colors group-hover:text-brand">
              {p.title}
            </span>
            <span className="text-xs font-medium text-muted">{formatDate(p.date)}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
