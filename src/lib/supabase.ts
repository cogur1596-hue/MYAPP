import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://wrpwwftzlanfyhodmvfv.supabase.co/rest/v1/';
export const SUPABASE_ANON_KEY = 'sb_publishable_fjqR2UmysN0Grxsg8CynOA_PCZb07F9';

const SUPABASE_BASE_URL = SUPABASE_URL.replace(/\/rest\/v1\/?$/, '');

export const supabase = createClient(SUPABASE_BASE_URL, SUPABASE_ANON_KEY);

export interface Listing {
  id: string;
  title: string;
  price_krw: number | null;
  category: string | null;
  seller_name: string | null;
  campus_zone: string | null;
  urgency_badge: string | null;
  image_url: string | null;
  created_at: string;
}

export const GENERATED_IMAGES = {
  engineeringMath: '/src/assets/images/engineering_math_notes_1796097306442.jpg',
  draftingSet: '/src/assets/images/architecture_drafting_set_1796097307111.jpg',
  varsityJacket: '/src/assets/images/campus_varsity_jacket_1796097307026.jpg',
  ti84Calculator: '/src/assets/images/ti84_calculator_1796097308227.jpg',
  vernierCalipers: '/src/assets/images/vernier_calipers_kit_1796097308257.jpg',
  casioCalculator: '/src/assets/images/casio_fx570_calculator_1796097308633.jpg',
} as const;

export const FALLBACK_LISTINGS: Listing[] = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    title: '항공기계과 공학수학 교재 + 필기노트',
    price_krw: 15000,
    category: '교재',
    seller_name: '김철수',
    campus_zone: '7호관',
    urgency_badge: '급처',
    image_url: GENERATED_IMAGES.engineeringMath,
    created_at: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    title: '실내건축디자인과 제도판 & T자 세트',
    price_krw: 45000,
    category: '전공교구',
    seller_name: '이영희',
    campus_zone: '도서관 앞',
    urgency_badge: '판매중',
    image_url: GENERATED_IMAGES.draftingSet,
    created_at: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    title: '인하공전 정품 돕바 L사이즈',
    price_krw: 30000,
    category: '의류',
    seller_name: '박지민',
    campus_zone: '학생회관 앞',
    urgency_badge: '네고가능',
    image_url: GENERATED_IMAGES.varsityJacket,
    created_at: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
  },
  {
    id: '11111111-1111-4111-8111-111111111104',
    title: 'TI-84 공학용 계산기',
    price_krw: 85000,
    category: '전자제품',
    seller_name: '최현우',
    campus_zone: '3호관 실습실',
    urgency_badge: '상태최상',
    image_url: GENERATED_IMAGES.ti84Calculator,
    created_at: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
  },
];

export const CAMPUS_SAFE_ZONES = [
  {
    id: 'zone-student-hall',
    name: '학생회관 1층 로비 (편의점 앞)',
    shortName: '학생회관 앞',
    note: '유동인구 많음 · CCTV 집중 구역',
    tag: '교내 1순위',
    walkTime: '도보 3분',
  },
  {
    id: 'zone-building-7',
    name: '7호관 / 종합관 1층 로비',
    shortName: '7호관',
    note: '공학계열 학과 접근 용이 · 실내 CCTV 완비',
    tag: '학우 추천',
    walkTime: '도보 1분',
  },
  {
    id: 'zone-library',
    name: '도서관 1층 오픈라운지 입구',
    shortName: '도서관 앞',
    note: '열람실 이용 전후 빠른 픽업',
    tag: '실내 공간',
    walkTime: '도보 2분',
  },
  {
    id: 'zone-building-3',
    name: '3호관 실습실 앞',
    shortName: '3호관 실습실',
    note: '전자/메카트로닉스 실습 수업 전후 직거래',
    tag: '실습동',
    walkTime: '도보 2분',
  },
  {
    id: 'zone-backgate',
    name: '인하대 후문 스타벅스 앞',
    shortName: '인하대 후문',
    note: '하교길 및 버스 환승 거점',
    tag: '후문 인접',
    walkTime: '도보 5분',
  },
] as const;

export const MARKET_CATEGORIES = [
  '전체',
  '교재',
  '전공교구',
  '전자제품',
  '의류',
] as const;

const LEGACY_URL_MAP: Record<string, string> = {
  url1: GENERATED_IMAGES.engineeringMath,
  url2: GENERATED_IMAGES.draftingSet,
  url3: GENERATED_IMAGES.varsityJacket,
  url4: GENERATED_IMAGES.ti84Calculator,
  url5: GENERATED_IMAGES.vernierCalipers,
  url6: GENERATED_IMAGES.casioCalculator,
};

export function resolveListingImageUrl(
  imageUrl: string | null | undefined,
  category?: string | null,
  title?: string | null
): string {
  const trimmed = (imageUrl ?? '').trim();
  if (trimmed && LEGACY_URL_MAP[trimmed]) {
    return LEGACY_URL_MAP[trimmed];
  }
  if (
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  ) {
    return trimmed;
  }

  const combined = `${category ?? ''} ${title ?? ''}`.toLowerCase();
  if (combined.includes('제도') || combined.includes('t자') || combined.includes('실내건축')) {
    return GENERATED_IMAGES.draftingSet;
  }
  if (combined.includes('과잠') || combined.includes('돕바') || combined.includes('의류')) {
    return GENERATED_IMAGES.varsityJacket;
  }
  if (combined.includes('ti-84') || combined.includes('그래핑')) {
    return GENERATED_IMAGES.ti84Calculator;
  }
  if (combined.includes('카시오') || combined.includes('fx-570')) {
    return GENERATED_IMAGES.casioCalculator;
  }
  if (combined.includes('캘리퍼스') || combined.includes('회로') || combined.includes('전공교구') || combined.includes('전자제품')) {
    return GENERATED_IMAGES.vernierCalipers;
  }
  return GENERATED_IMAGES.engineeringMath;
}

export function formatPriceKrw(price: number | null | undefined): string {
  if (typeof price !== 'number' || Number.isNaN(price)) {
    return '가격 협의';
  }
  return `₩${price.toLocaleString('ko-KR')}`;
}

export function formatRelativeKoreanTime(isoString: string): string {
  const diffMs = Date.now() - new Date(isoString).getTime();
  if (Number.isNaN(diffMs) || diffMs < 60_000) return '방금 전';
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins}분 전`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}시간 전`;
  const days = Math.floor(hours / 24);
  return `${days}일 전`;
}
