import Link from 'next/link';
import { notFound } from 'next/navigation';
import Reveal from '../../components/Reveal';
import SiteHeader from '../../components/SiteHeader';
import SiteFooter from '../../components/SiteFooter';
import LatestPosts from '../../components/LatestPosts';
import WalkthroughTabs from '../../components/WalkthroughTabs';
import { PRODUCTS, getProduct } from '../../data/products';

export const dynamicParams = false;

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};

  const title = product.seoTitle ?? `${product.name} — ${product.tagline}`;
  const description = product.seoDescription ?? product.summary;
  return {
    title,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title,
      description,
      url: `/products/${product.slug}`,
      type: 'website',
      images: [{ url: product.shot, alt: `${product.name} 미리보기` }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [product.shot],
    },
  };
}

// JSON-LD용 제품별 분류·운영체제 (products.js의 href·ios·android와 일치)
const APP_META = {
  okche: { category: 'LifestyleApplication', operatingSystem: 'Android' },
  clipnote: { category: 'UtilitiesApplication', operatingSystem: ['Web', 'iOS'] },
  takeaseat: { category: 'BusinessApplication', operatingSystem: 'Web' },
  sweepea: { category: 'MultimediaApplication', operatingSystem: ['Web', 'Android'] },
  pikaplayer: { category: 'MultimediaApplication', operatingSystem: 'Android' },
  obi: { category: 'SocialNetworkingApplication', operatingSystem: 'Web' },
  daichuu: { category: 'GameApplication', operatingSystem: 'Web' },
  blog: { category: 'UtilitiesApplication', operatingSystem: 'Web' },
};

function WalkthroughSteps({ steps, slug }) {
  return (
    <ol className="grid gap-4 sm:grid-cols-2">
      {steps.map(([description, screenshot, alt], index) => (
        <li key={description} className="rounded-[var(--radius-card)] border border-border bg-white p-5">
          <p className="flex gap-3 break-keep text-sm leading-relaxed text-ink">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-white">
              {index + 1}
            </span>
            {description}
          </p>
          {screenshot && (
            <img
              src={`/shots/${slug}/${screenshot}.webp`}
              alt={alt}
              loading="lazy"
              decoding="async"
              className="mx-auto mt-4 h-auto w-full max-w-[16rem] rounded-xl border border-border"
            />
          )}
        </li>
      ))}
    </ol>
  );
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const {
    name, tagline, summary, benefits, walkthroughs, appGuide, features, gallery, steps, faq, androidScreens, quickLinks,
    href, ctaLabel, ios, android, price, shot, shotWidth, shotHeight, shotAlt, shotHref, shotCaption, accent,
  } = product;
  const others = PRODUCTS.filter((p) => p.slug !== slug);

  const appMeta = APP_META[slug] ?? { category: 'UtilitiesApplication', operatingSystem: 'Web' };
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name,
        applicationCategory: appMeta.category,
        operatingSystem: appMeta.operatingSystem,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' },
        description: product.seoDescription ?? product.summary,
        url: `https://pikaworks.kr/products/${slug}`,
      },
      ...(faq?.length > 0
        ? [
            {
              '@type': 'FAQPage',
              mainEntity: faq.map((item) => ({
                '@type': 'Question',
                name: item.q,
                acceptedAnswer: { '@type': 'Answer', text: item.a },
              })),
            },
          ]
        : []),
    ],
  };

  const androidLink = android && (
    <a
      href={android}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2.5 rounded-2xl bg-ink px-5 py-3 text-left text-white shadow-lg shadow-ink/20 transition-transform duration-300 hover:-translate-y-0.5"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M3.6 2.3c-.3.3-.5.8-.5 1.5v16.4c0 .7.2 1.2.5 1.5l.1.1 9.2-9.2v-.2L3.7 2.2l-.1.1zm12 9.1l-2.7-2.7 3.4-3.4 4 2.3c1.2.7 1.2 1.8 0 2.5l-4.7 1.3zm-.6.6l-2.8 2.8 3.5 3.5 4.7-2.7c1.2-.7 1.2-1.8 0-2.5L15 12zm-2.1 2.1L3.8 23l9.1-9z"/></svg>
      <span><span className="block text-[10px] leading-tight text-white/70">Google Play에서</span><span className="block text-sm font-bold leading-tight">다운로드</span></span>
    </a>
  );

  return (
    <div className="min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <SiteHeader />

      {/* ── hero ───────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-border bg-bg-soft px-5 py-20 sm:py-24">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="animate-blob-1 absolute -left-24 -top-24 h-80 w-80 rounded-full blur-3xl"
            style={{ background: `${accent}12` }}
          />
          <div className="animate-blob-2 absolute -right-16 top-16 h-72 w-72 rounded-full bg-gold/15 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-3xl text-center">
          <Reveal as="p" className="mb-6">
            <Link
              href="/#products"
              className="inline-flex items-center gap-1 text-sm font-medium text-brand transition-colors hover:text-brand-strong"
            >
              <span aria-hidden>←</span> 제품 목록
            </Link>
          </Reveal>
          <Reveal
            as="h1"
            className="text-4xl font-black leading-[1.15] tracking-tight text-ink sm:text-5xl"
          >
            {name}
          </Reveal>
          <Reveal as="p" delay={80} className="mt-4 flex items-center justify-center gap-2 break-keep text-lg font-semibold text-ink sm:text-xl">
            <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: accent }} />
            {tagline}
          </Reveal>
          {(price || ios) && (
            <Reveal delay={120} className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {price && (
                <span className="rounded-full border border-border bg-white/90 px-3 py-1 text-xs font-semibold tracking-wide text-ink">
                  {price}
                </span>
              )}
              {ios && (
                <span className="rounded-full border border-border bg-white/90 px-3 py-1 text-xs font-semibold tracking-wide text-ink">
                  iOS 앱 제공
                </span>
              )}
            </Reveal>
          )}
          <Reveal
            as="p"
            delay={180}
            className="mx-auto mt-5 max-w-xl break-keep text-base leading-relaxed text-ink sm:text-lg"
          >
            {summary}
          </Reveal>
          <Reveal delay={240} className="mt-8 flex flex-wrap items-center justify-center gap-3 text-ink">
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-semibold text-ink shadow-lg shadow-gold/30 transition-[transform,background] duration-300 hover:-translate-y-0.5 hover:bg-gold-strong"
            >
              {ctaLabel}
              <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5">
                ↗
              </span>
            </a>
            {androidLink}
            {ios && (
              <a
                href={ios}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-2xl bg-ink px-5 py-3 text-left text-white shadow-lg shadow-ink/20 transition-transform duration-300 hover:-translate-y-0.5"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.53 4.08zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                </svg>
                <span><span className="block text-[10px] leading-tight text-white/70">App Store에서</span><span className="block text-sm font-bold leading-tight">다운로드</span></span>
              </a>
            )}
          </Reveal>
          {appGuide?.length > 0 && (
            <a href="#app-screens" className="mt-5 inline-block text-sm font-semibold text-brand underline decoration-brand/30 underline-offset-4 hover:text-brand-strong">
              앱 사용 순서 보기 <span aria-hidden>↓</span>
            </a>
          )}
        </div>
      </section>

      {appGuide?.length > 0 && (
        <section id="app-screens" aria-labelledby="app-guide-title" className="scroll-mt-24 border-t border-border bg-bg-soft">
          <div className="mx-auto max-w-5xl px-5 py-14 sm:py-16">
            <div className="mb-8 text-center">
              <h2 id="app-guide-title" className="text-2xl font-black tracking-tight text-ink sm:text-3xl">
                옥체, 이렇게 써 보세요
              </h2>
              <p className="mx-auto mt-3 max-w-lg break-keep text-sm leading-relaxed text-muted">
                필요한 상황을 골라 화면과 함께 따라 해 보세요. 이미지를 누르면 더 크게 볼 수 있어요.
              </p>
            </div>
            <WalkthroughTabs labels={appGuide.map((tab) => tab.label)} ariaLabel="옥체 이용 방법">
              {appGuide.map((tab) => (
                <div key={tab.label}>
                  <p className="mb-5 break-keep text-sm leading-relaxed text-ink">{tab.intro}</p>
                  <ol className={`grid gap-4 sm:grid-cols-2 ${tab.steps.length === 3 ? 'lg:grid-cols-3' : ''}`}>
                    {tab.steps.map(([title, description, shotName, alt], index) => {
                      const src = `/shots/${slug}/preview/${shotName}-600.webp`;
                      return (
                        <li key={shotName} className="flex min-w-0 flex-col rounded-[var(--radius-card)] border border-border bg-white p-5">
                          <div className="flex items-start gap-3">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-white">
                              {index + 1}
                            </span>
                            <div className="min-w-0 break-keep">
                              <h3 className="text-base font-bold text-ink">{title}</h3>
                              <p className="mt-1.5 text-sm leading-relaxed text-muted">{description}</p>
                            </div>
                          </div>
                          <div className="mt-auto pt-5">
                            <a
                              href={src}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${title} 화면 크게 보기 (새 탭)`}
                              className="mx-auto block w-full max-w-[15rem] overflow-hidden rounded-xl border border-border focus-visible:outline-2 focus-visible:outline-brand"
                            >
                              <img src={src} alt={alt} width={600} height={1304} loading="lazy" decoding="async" className="block h-auto w-full" />
                            </a>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              ))}
            </WalkthroughTabs>
          </div>
        </section>
      )}

      {/* ── 대표 화면 ──────────────────────────── */}
      {shot && !androidScreens?.length && !appGuide?.length && (
        <section className="mx-auto max-w-5xl px-5 py-14 sm:py-16">
          <Reveal>
            <a
              href={shotHref ?? href}
              target="_blank"
              rel="noopener noreferrer"
              className="block overflow-hidden rounded-[var(--radius-card)] border border-border bg-white shadow-[0_24px_60px_-30px_rgba(28,28,30,0.4)] transition-transform duration-500 hover:-translate-y-1"
            >
              <img src={shot} alt={shotAlt ?? `${name} 화면`} width={shotWidth} height={shotHeight} className="h-auto w-full" />
            </a>
            {shotCaption && <p className="mt-4 break-keep text-center text-sm text-muted">{shotCaption}</p>}
          </Reveal>
        </section>
      )}

      {quickLinks?.length > 0 && (
        <section aria-labelledby="quick-links-title" className="border-t border-border bg-bg-soft">
          <div className="mx-auto max-w-5xl px-5 py-14 sm:py-16">
            <h2 id="quick-links-title" className="mb-7 text-2xl font-black tracking-tight text-ink sm:text-3xl">필요한 것부터 찾아보세요</h2>
            <ul className="grid gap-4 sm:grid-cols-3">
              {quickLinks.map((item) => (
                <li key={item.href} className="min-w-0">
                  <a href={item.href} className="group flex h-full flex-col rounded-[var(--radius-card)] border border-border bg-white p-5 focus-visible:outline-2 focus-visible:outline-brand">
                    <h3 className="break-keep text-base font-bold text-ink">{item.title}</h3>
                    <p className="mt-2 break-keep text-sm leading-relaxed text-muted">{item.desc}</p>
                    <span className="mt-auto pt-4 text-sm font-semibold text-brand group-hover:underline">{item.label} <span aria-hidden>→</span></span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {androidScreens?.length > 0 && (
        <section id="app-screens" aria-labelledby="app-screens-title" className="scroll-mt-24 border-t border-border bg-white">
          <div className="mx-auto max-w-5xl px-5 py-12 sm:py-16">
            <Reveal className="mb-7 text-center sm:mb-9">
              <h2 id="app-screens-title" className="text-2xl font-black tracking-tight text-ink sm:text-3xl">
                안드로이드 앱 화면
              </h2>
              <p className="mt-2 text-sm text-muted">이미지를 누르면 크게 볼 수 있어요.</p>
            </Reveal>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-6 lg:grid-cols-3">
              {androidScreens.map((screen) => (
                <li key={screen.src} className="min-w-0">
                  <figure>
                    <a
                      href={screen.src}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${screen.title} 화면 크게 보기 (새 탭)`}
                      className="block overflow-hidden rounded-xl border border-border bg-bg-soft transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                    >
                      <img
                        src={screen.src}
                        alt={screen.alt}
                        width={810}
                        height={1440}
                        loading="lazy"
                        decoding="async"
                        className="block h-auto w-full"
                      />
                    </a>
                    <figcaption className="mt-2 break-keep text-center text-sm font-semibold text-ink">
                      {screen.title}
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {walkthroughs?.length > 0 && (
        <section aria-labelledby="walkthrough-title" className="border-t border-border bg-bg-soft">
          <div className="mx-auto max-w-5xl px-5 py-16 sm:py-20">
            <h2 id="walkthrough-title" className="mb-10 text-center text-2xl font-black tracking-tight text-ink sm:text-3xl">
              가족 앨범에 들어가는 방법
            </h2>
            <WalkthroughTabs labels={['웹에서 보기', '안드로이드 앱에서 보기']}>
              <WalkthroughSteps steps={walkthroughs[1].steps} slug={slug} />
              <WalkthroughSteps steps={walkthroughs[2].steps} slug={slug} />
            </WalkthroughTabs>
            <details className="mt-8 rounded-[var(--radius-card)] border border-border bg-white p-5">
              <summary className="cursor-pointer text-lg font-bold text-ink">
                {walkthroughs[0].title}
              </summary>
              <div className="mt-5">
                <WalkthroughSteps steps={walkthroughs[0].steps} slug={slug} />
              </div>
            </details>
          </div>
        </section>
      )}

      {/* ── 왜 쓰나요 ──────────────────────────── */}
      {benefits?.length > 0 && (
        <section className="border-t border-border bg-ink">
          <div className="mx-auto max-w-5xl px-5 py-16 sm:py-20">
            <Reveal className="mb-10 text-center">
              <h2 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
                왜 쓰나요
              </h2>
            </Reveal>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {benefits.map((b, i) => (
                <Reveal as="li" key={b.title} delay={i * 90}>
                  <div className="h-full rounded-[var(--radius-card)] border border-white/10 bg-white/5 p-6">
                    <h3
                      className="text-base font-bold tracking-tight"
                      style={{ color: accent }}
                    >
                      {b.title}
                    </h3>
                    <p className="mt-2 break-keep text-sm leading-relaxed text-white/70">
                      {b.desc}
                    </p>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ── 화면 미리보기 ──────────────────────── */}
      {gallery?.length > 0 && (
        <section
          id={slug === 'okche' && !androidScreens?.length && !appGuide?.length ? 'app-screens' : undefined}
          className={slug === 'okche' ? 'scroll-mt-24 border-t border-border bg-bg-soft' : 'border-t border-border bg-bg-soft'}
        >
          <div className="mx-auto max-w-5xl px-5 py-16 sm:py-20">
            <Reveal className="mb-12 text-center">
              <h2 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">
                화면 미리보기
              </h2>
              <p className="mt-3 text-sm text-muted">
                실제 서비스 화면과, 그 화면에서 무엇을 하는지 함께 정리했습니다.
              </p>
            </Reveal>

            <ul className="flex flex-col gap-14 sm:gap-20">
              {gallery.map((g, i) => (
                <Reveal as="li" key={g.src}>
                  <div className="mx-auto max-w-2xl text-center">
                    <span
                      className="text-xs font-bold tracking-[0.12em]"
                      style={{ color: accent }}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <h3 className="mt-2 text-lg font-bold tracking-tight text-ink">
                      {g.title}
                    </h3>
                    <p className="mt-3 break-keep text-sm leading-relaxed text-muted">
                      {g.desc}
                    </p>
                  </div>
                  {/* PC·모바일 두 벌이면 휴대폰 틀이 PC 화면 오른쪽 끝을 4%만 덮고 아래로 살짝 내려온다 */}
                  <figure className={`relative mt-8 ${g.mobileSrc ? 'pb-[6%]' : ''}`}>
                    <img
                      src={g.src}
                      width={g.width}
                      height={g.height}
                      alt={`${name} ${g.title}${slug === 'okche' ? ' 앱 화면' : ' PC 화면'}`}
                      loading="lazy"
                      style={g.maxWidth ? { maxWidth: g.maxWidth } : undefined}
                      className={`${g.mobileSrc ? 'w-[83%]' : g.maxWidth ? 'mx-auto w-full' : 'w-full'} rounded-[var(--radius-card)] border border-border bg-white shadow-[0_18px_50px_-28px_rgba(28,28,30,0.45)]`}
                    />
                    {g.mobileSrc && (
                      <div className="absolute bottom-0 right-0 w-[21%] rounded-[14%/6.5%] bg-ink p-[0.8%] shadow-[0_24px_60px_-20px_rgba(28,28,30,0.7)] ring-1 ring-black/10">
                        <img
                          src={g.mobileSrc}
                          alt={`${name} ${g.title} 모바일 화면`}
                          loading="lazy"
                          className="w-full rounded-[11%/5%] bg-white"
                        />
                      </div>
                    )}
                  </figure>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ── 기능 ───────────────────────────────── */}
      <section className="border-t border-border bg-white">
        <div className="mx-auto max-w-5xl px-5 py-16 sm:py-20">
          <Reveal className="mb-10 text-center">
            <h2 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">
              무엇을 할 수 있나요
            </h2>
          </Reveal>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {features.map((f, i) => (
              <Reveal as="li" key={f.title} delay={(i % 2) * 90}>
                <div className="h-full rounded-[var(--radius-card)] border border-border bg-bg-soft p-6">
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full"
                      style={{ background: accent }}
                    />
                    <h3 className="text-base font-bold tracking-tight text-ink">{f.title}</h3>
                  </div>
                  <p className="mt-2 break-keep text-sm leading-relaxed text-muted">{f.desc}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ── 시작하는 법 ────────────────────────── */}
      {steps?.length > 0 && (
        <section className="border-t border-border bg-bg-soft">
          <div className="mx-auto max-w-5xl px-5 py-16 sm:py-20">
            <Reveal className="mb-10 text-center">
              <h2 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">
                이렇게 시작해요
              </h2>
            </Reveal>
            <ol className="mx-auto grid max-w-3xl grid-cols-1 gap-4">
              {steps.map((s, i) => (
                <Reveal as="li" key={s} delay={i * 70}>
                  <div className="flex items-start gap-4 rounded-[var(--radius-card)] border border-border bg-white p-5">
                    <span
                      className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                      style={{ background: accent }}
                    >
                      {i + 1}
                    </span>
                    <p className="break-keep text-sm leading-relaxed text-ink/80">{s}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* ── blog feed (blog 페이지에서만) ───────── */}
      {slug === 'blog' && (
        <section className="border-t border-border bg-white">
          <div className="mx-auto max-w-5xl px-5 py-16 sm:py-20">
            <Reveal className="mb-8">
              <h2 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">최신 글</h2>
            </Reveal>
            <Reveal delay={80}>
              <LatestPosts />
            </Reveal>
          </div>
        </section>
      )}

      {/* ── FAQ ────────────────────────────────── */}
      {faq?.length > 0 && (
        <section className="border-t border-border bg-white">
          <div className="mx-auto max-w-5xl px-5 py-16 sm:py-20">
            <Reveal className="mb-10 text-center">
              <h2 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">
                자주 묻는 질문
              </h2>
            </Reveal>
            <ul className="mx-auto max-w-3xl">
              {faq.map((item, i) => (
                <Reveal as="li" key={item.q} delay={i * 60} className="border-b border-border">
                  {/* details/summary — 스크립트 없이도 열립니다 */}
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-sm font-semibold text-ink transition-colors hover:text-brand">
                      {item.q}
                      <span
                        aria-hidden
                        className="shrink-0 text-lg font-normal text-muted transition-transform duration-300 group-open:rotate-45"
                      >
                        +
                      </span>
                    </summary>
                    <p className="break-keep pb-5 text-sm leading-relaxed text-muted">{item.a}</p>
                  </details>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ── CTA ────────────────────────────────── */}
      <section className="border-t border-border bg-bg-soft">
        <div className="mx-auto max-w-5xl px-5 py-16 text-center sm:py-20">
          <Reveal>
            <h2 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">
              지금 바로 써보세요
            </h2>
            {price && (
              <p className="mt-3 text-sm text-muted">{price}로 시작할 수 있습니다.</p>
            )}
          </Reveal>
          <Reveal delay={90} className="mt-7 flex flex-wrap items-center justify-center gap-3 text-ink">
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand/30 transition-[transform,background] duration-300 hover:-translate-y-0.5 hover:bg-brand-strong"
            >
              {ctaLabel}
              <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5">
                ↗
              </span>
            </a>
            {androidLink}
            {ios && (
              <a
                href={ios}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-6 py-3 text-sm font-semibold text-ink transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-24px_rgba(28,28,30,0.4)]"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.53 4.08zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                </svg>
                <span><span className="block text-[10px] leading-tight text-white/70">App Store에서</span><span className="block text-sm font-bold leading-tight">다운로드</span></span>
              </a>
            )}
          </Reveal>
        </div>
      </section>

      {/* ── 다른 제품 ──────────────────────────── */}
      <section className="border-t border-border bg-white">
        <div className="mx-auto max-w-5xl px-5 py-16 sm:py-20">
          <Reveal className="mb-8">
            <h2 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">다른 제품</h2>
          </Reveal>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {others.map((p, i) => (
              <Reveal as="li" key={p.slug} delay={i * 90}>
                <Link
                  href={`/products/${p.slug}`}
                  className="group flex h-full flex-col gap-2 rounded-[var(--radius-card)] border border-border bg-bg-soft p-6 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_20px_50px_-28px_rgba(138,86,11,0.45)]"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full"
                      style={{ background: p.accent }}
                    />
                    <span className="text-base font-bold tracking-tight text-ink transition-colors group-hover:text-brand">
                      {p.name}
                    </span>
                  </div>
                  <span className="break-keep text-sm leading-relaxed text-muted">{p.tagline}</span>
                  {p.whenToUse && (
                    <span className="break-keep text-sm leading-relaxed text-ink/70">
                      {p.whenToUse}
                    </span>
                  )}
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
