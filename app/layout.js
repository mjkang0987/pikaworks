import './globals.css';

const SITE_URL = 'https://pikaworks.kr';
const DESCRIPTION =
  'PIKAWORKS는 링크 카드 앱 ClipNote, 무료 예약·고객 관리 Take a Seat, 비공개 가족 앨범 스위피, 광고 없는 동영상 플레이어 Pika Player, 매일 두뇌 퍼즐 데이츄, 오픈채팅방 벙 모집·정산 오벙잇, 부동산 계산기 블로그를 만듭니다.';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'PIKAWORKS — 일상을 정리하는 작은 도구들',
    template: '%s | PIKAWORKS',
  },
  description: DESCRIPTION,
  keywords: [
    'PIKAWORKS',
    '피카웍스',
    'ClipNote',
    '클립노트',
    'Take a Seat',
    'takeaseat',
    '테이크어시트',
    '예약 관리',
    '스위피',
    'Sweepea',
    '가족 앨범',
    'Pika Player',
    '피카 플레이어',
    '동영상 플레이어',
    '데이츄',
    'daichuu',
    '두뇌 퍼즐',
    '오벙잇',
    '벙 정산',
    '북마크',
    '링크 공유',
    'pikaworks blog',
  ],
  authors: [{ name: 'PIKAWORKS' }],
  creator: 'PIKAWORKS',
  publisher: 'PIKAWORKS',
  alternates: {
    canonical: '/',
  },
  verification: {
    other: {
      'naver-site-verification': '088e95e2791517e250257e4b5f6aed4b290b03d4',
    },
  },
  icons: {
    icon: '/favicon.svg',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: 'PIKAWORKS — 일상을 정리하는 작은 도구들',
    description: DESCRIPTION,
    url: SITE_URL,
    siteName: 'PIKAWORKS',
    locale: 'ko_KR',
    type: 'website',
    images: [
      {
        url: '/og.png',
        width: 1200,
        height: 630,
        alt: 'PIKAWORKS — 일상을 정리하는 작은 도구들',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PIKAWORKS — 일상을 정리하는 작은 도구들',
    description: DESCRIPTION,
    images: ['/og.png'],
  },
};

export const viewport = {
  themeColor: '#38352F',
};

const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'PIKAWORKS',
      url: SITE_URL,
      logo: `${SITE_URL}/logo-dark.svg`,
      email: 'pikaworks.help@gmail.com',
      slogan: '일상을 정리하는 작은 도구들',
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'PIKAWORKS',
      description: DESCRIPTION,
      publisher: { '@id': `${SITE_URL}/#organization` },
      inLanguage: 'ko-KR',
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <head>
        {/* 스크립트가 켜져 있을 때만 스크롤 리빌 초기 숨김을 활성화한다.
            (JS 비활성 환경에서는 이 스크립트가 실행되지 않아 전부 그대로 보인다) */}
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js')",
          }}
        />
      </head>
      <body>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
      </body>
    </html>
  );
}
