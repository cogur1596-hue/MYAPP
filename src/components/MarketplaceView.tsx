import { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Flame,
  Heart,
  MapPin,
  MessageSquare,
  PenSquare,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import {
  CAMPUS_SAFE_ZONES,
  formatPriceKrw,
  formatRelativeKoreanTime,
  MARKET_CATEGORIES,
  type Listing,
} from '../lib/supabase';
import SmartImage from './SmartImage';

interface MarketplaceViewProps {
  listings: Listing[];
  isLoading: boolean;
  dbNotice: string | null;
  isPermissionError?: boolean;
  likedIds: string[];
  onToggleLike: (id: string) => void;
  onSelectListing: (listing: Listing) => void;
  onOpenCreate: () => void;
  onRefresh: () => void;
  onOpenCampusFeed: () => void;
}

const GRANT_SQL_SNIPPET = `GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON TABLE public.listings TO anon, authenticated;`;

export default function MarketplaceView({
  listings,
  isLoading,
  dbNotice,
  isPermissionError = false,
  likedIds,
  onToggleLike,
  onSelectListing,
  onOpenCreate,
  onRefresh,
  onOpenCampusFeed,
}: MarketplaceViewProps) {
  const [copiedGrantSql, setCopiedGrantSql] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('전체');
  const [selectedZone, setSelectedZone] = useState<string>('전체 캠퍼스');
  const [sortOrder, setSortOrder] = useState<'latest' | 'priceAsc' | 'priceDesc'>('latest');
  const [showZoneModal, setShowZoneModal] = useState(false);

  const dynamicCategories = useMemo(() => {
    const base = new Set<string>(MARKET_CATEGORIES);
    listings.forEach((item) => {
      if (item.category && item.category.trim()) {
        base.add(item.category.trim());
      }
    });
    return Array.from(base);
  }, [listings]);

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = listings.filter((item) => {
      const catMatch =
        selectedCategory === '전체' || (item.category ?? '') === selectedCategory;
      const zoneMatch =
        selectedZone === '전체 캠퍼스' ||
        (item.campus_zone ?? '').includes(selectedZone.replace(' 앞', ''));
      const queryMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        (item.category ?? '').toLowerCase().includes(q) ||
        (item.campus_zone ?? '').toLowerCase().includes(q) ||
        (item.seller_name ?? '').toLowerCase().includes(q);
      return catMatch && zoneMatch && queryMatch;
    });

    if (sortOrder === 'priceAsc') {
      return [...list].sort((a, b) => (a.price_krw ?? 0) - (b.price_krw ?? 0));
    }
    if (sortOrder === 'priceDesc') {
      return [...list].sort((a, b) => (b.price_krw ?? 0) - (a.price_krw ?? 0));
    }
    return list;
  }, [listings, searchQuery, selectedCategory, selectedZone, sortOrder]);

  return (
    <div className="space-y-5">
      {/* Location Selector & Search Row */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#4840E5] shrink-0" />
            <label className="sr-only" htmlFor="campus-zone-filter">
              캠퍼스 구역 선택
            </label>
            <div className="relative">
              <select
                id="campus-zone-filter"
                value={selectedZone}
                onChange={(e) => setSelectedZone(e.target.value)}
                className="appearance-none bg-indigo-50/70 hover:bg-indigo-100/70 text-[#4840E5] text-xs sm:text-sm font-semibold pl-3 pr-8 py-2 rounded-xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="전체 캠퍼스">인하공전 캠퍼스 · 후문가 (전체)</option>
                {CAMPUS_SAFE_ZONES.map((z) => (
                  <option key={z.id} value={z.shortName}>
                    {z.shortName}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#4840E5] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-100 rounded-xl px-2.5 py-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
              <select
                aria-label="정렬 순서"
                value={sortOrder}
                onChange={(e) =>
                  setSortOrder(e.target.value as 'latest' | 'priceAsc' | 'priceDesc')
                }
                className="bg-transparent text-xs font-medium text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="latest">최신 등록순</option>
                <option value="priceAsc">낮은 가격순</option>
                <option value="priceDesc">높은 가격순</option>
              </select>
            </div>
            <button
              type="button"
              onClick={onRefresh}
              title="새로고침"
              className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="전공서적, 실습복, 제도판, 공학용 계산기 검색"
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-colors"
          />
        </div>

        {/* Live Activity Banner */}
        <button
          type="button"
          onClick={onOpenCampusFeed}
          className="w-full flex items-center justify-between gap-3 rounded-xl bg-[#F4F3FF] hover:bg-indigo-100/70 px-4 py-2.5 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-700 min-w-0">
            <Flame className="w-4 h-4 text-[#FF5733] shrink-0" />
            <span className="truncate">
              <strong className="text-[#FF5733] font-bold">LIVE</strong> 지금{' '}
              <strong className="text-[#4840E5] font-semibold">7호관 로비</strong>에서{' '}
              <strong className="text-[#4840E5] font-semibold">18명</strong>의 학우가 직거래 중!
            </span>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
        </button>

        {/* Interactive Category Filter Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {dynamicCategories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#4840E5] text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {dbNotice && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <span>{dbNotice}</span>
          {isPermissionError && (
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard?.writeText(GRANT_SQL_SNIPPET);
                } catch {
                  // ignore clipboard failure
                }
                setCopiedGrantSql(true);
                setTimeout(() => setCopiedGrantSql(false), 2500);
              }}
              className="px-3 py-1.5 rounded-lg bg-amber-900 text-white font-semibold whitespace-nowrap shrink-0 cursor-pointer hover:bg-amber-800 transition-colors"
            >
              {copiedGrantSql ? 'GRANT SQL 복사됨' : 'Supabase GRANT SQL 복사'}
            </button>
          )}
        </div>
      )}

      {/* Marketplace Feed Grid */}
      {isLoading && listings.length === 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((skeleton) => (
            <div
              key={skeleton}
              className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] bg-slate-200" />
              <div className="p-3.5 space-y-2.5">
                <div className="h-3 w-16 bg-slate-200 rounded" />
                <div className="h-4 w-full bg-slate-200 rounded" />
                <div className="h-5 w-24 bg-slate-200 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredListings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center">
          <p className="text-sm font-semibold text-slate-800">
            조건에 맞는 캠퍼스 매물이 없습니다.
          </p>
          <p className="text-xs text-slate-500 mt-1">
            검색어나 카테고리 필터를 초기화하거나 직접 물품을 등록해 보세요.
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('전체');
                setSelectedZone('전체 캠퍼스');
              }}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              필터 초기화
            </button>
            <button
              type="button"
              onClick={onOpenCreate}
              className="px-4 py-2 rounded-xl bg-[#FF5733] hover:bg-[#e54927] text-xs font-semibold text-white cursor-pointer"
            >
              + 첫 물품 등록하기
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {filteredListings.map((item, idx) => {
            const liked = likedIds.includes(item.id);
            const likeCount = (liked ? 1 : 0) + 8 + ((idx * 3) % 9);
            const chatCount = 2 + ((idx * 2) % 5);
            const isHighlightBadge =
              item.urgency_badge === '인기' || item.urgency_badge === '급처';

            return (
              <article
                key={item.id}
                className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden hover:border-indigo-300 hover:shadow-md transition-all flex flex-col"
              >
                <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => onSelectListing(item)}
                    className="w-full h-full block cursor-pointer text-left"
                  >
                    <SmartImage
                      src={item.image_url}
                      category={item.category}
                      title={item.title}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                    />
                  </button>

                  {item.urgency_badge && (
                    <span
                      className={`absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold tracking-tight shadow-sm ${
                        isHighlightBadge
                          ? 'bg-[#FF5733] text-white'
                          : 'bg-slate-900/75 text-white backdrop-blur-sm'
                      }`}
                    >
                      {item.urgency_badge}
                    </span>
                  )}

                  <button
                    type="button"
                    aria-label="찜하기"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleLike(item.id);
                    }}
                    className="absolute bottom-2.5 right-2.5 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-slate-600 hover:text-[#FF5733] shadow-sm cursor-pointer transition-colors"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        liked ? 'fill-[#FF5733] text-[#FF5733]' : ''
                      }`}
                    />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectListing(item)}
                  className="p-3.5 flex-1 flex flex-col justify-between text-left cursor-pointer"
                >
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#4840E5] mb-1.5">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate">{item.campus_zone || '교내 직거래'}</span>
                      {item.category && (
                        <>
                          <span className="text-slate-300">·</span>
                          <span className="text-slate-500 truncate">{item.category}</span>
                        </>
                      )}
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 line-clamp-2 leading-snug">
                      {item.title}
                    </h3>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-100">
                    <div className="text-base sm:text-lg font-bold text-slate-900 font-mono-num">
                      {formatPriceKrw(item.price_krw)}
                    </div>
                    <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-slate-500">
                      <span className="truncate font-medium text-indigo-700">
                        {item.seller_name || '인증 학우'} ·{' '}
                        <span className="text-slate-400 font-normal">
                          {formatRelativeKoreanTime(item.created_at)}
                        </span>
                      </span>
                      <span className="flex items-center gap-2 shrink-0 tabular-nums">
                        <span className="inline-flex items-center gap-0.5">
                          <Heart className="w-3 h-3" />
                          {likeCount}
                        </span>
                        <span className="inline-flex items-center gap-0.5">
                          <MessageSquare className="w-3 h-3" />
                          {chatCount}
                        </span>
                      </span>
                    </div>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      )}

      {/* Safety Hub Guide Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#4840E5] text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900">
              안전 직거래 거점 이용 안내
            </div>
            <p className="text-xs text-slate-500">
              CCTV가 녹화 중인 교내 공식 안전 부스 5곳에서 안심 직거래하세요.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowZoneModal(true)}
            className="h-10 px-4 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-[#4840E5] text-xs font-semibold transition-colors cursor-pointer"
          >
            거점 안내 보기
          </button>
          <button
            type="button"
            onClick={onOpenCreate}
            className="h-10 px-4 rounded-xl bg-[#FF5733] hover:bg-[#e54927] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <PenSquare className="w-3.5 h-3.5" />
            <span>글쓰기</span>
          </button>
        </div>
      </div>

      {/* Safe Zone Guide Modal */}
      {showZoneModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                인하공전 공식 안전 직거래 거점 (5곳)
              </h3>
              <button
                type="button"
                onClick={() => setShowZoneModal(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                닫기
              </button>
            </div>
            <div className="space-y-2.5 max-h-[60vh] overflow-y-auto">
              {CAMPUS_SAFE_ZONES.map((zone) => (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => {
                    setSelectedZone(zone.shortName);
                    setShowZoneModal(false);
                  }}
                  className="w-full text-left rounded-2xl border border-slate-200 hover:border-indigo-300 p-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{zone.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{zone.note}</div>
                  </div>
                  <span className="text-xs font-semibold text-[#4840E5] whitespace-nowrap shrink-0">
                    {zone.walkTime}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
