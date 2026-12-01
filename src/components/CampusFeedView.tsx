import { Flame, MapPin, ShieldCheck, Users } from 'lucide-react';
import { CAMPUS_SAFE_ZONES, formatPriceKrw, type Listing } from '../lib/supabase';

interface CampusFeedViewProps {
  listings: Listing[];
  onSelectListing: (listing: Listing) => void;
  onGoHome: () => void;
}

export default function CampusFeedView({
  listings,
  onSelectListing,
  onGoHome,
}: CampusFeedViewProps) {
  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF5733] mb-1">
            <Flame className="w-4 h-4" />
            <span>캠퍼스 실시간 피드</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            오늘 인하공전 직거래 핫스팟 & 공강 매칭 현황
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            공강 시간대(12:00 ~ 14:00) 교내 안전 부스 거래 성사율이 가장 높습니다.
          </p>
        </div>

        <button
          type="button"
          onClick={onGoHome}
          className="h-10 px-4 rounded-xl bg-[#4840E5] hover:bg-indigo-700 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
        >
          전체 매물 보기
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3.5">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <ShieldCheck className="w-4 h-4 text-[#4840E5]" />
            <span>교내 공식 세이프존 실시간 혼잡도</span>
          </div>

          <div className="space-y-2.5">
            {CAMPUS_SAFE_ZONES.map((zone, i) => (
              <div
                key={zone.id}
                className="rounded-xl bg-[#F6F7FB] border border-slate-200/60 p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#4840E5] shrink-0" />
                    <span className="truncate">{zone.name}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{zone.note}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs font-bold text-[#4840E5] inline-flex items-center gap-1 font-mono-num">
                    <Users className="w-3.5 h-3.5" />
                    {12 - i * 2}명 대기
                  </div>
                  <div className="text-[11px] text-slate-500">{zone.walkTime}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3.5">
          <div className="text-sm font-bold text-slate-900">방금 올라온 학우 매물</div>
          <div className="space-y-2.5">
            {listings.slice(0, 5).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectListing(item)}
                className="w-full text-left rounded-xl border border-slate-200/80 hover:border-indigo-300 p-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-xs text-[#4840E5] font-semibold">
                    {item.campus_zone || '교내'} · {item.category || '매물'}
                  </div>
                  <div className="text-sm font-bold text-slate-900 truncate mt-0.5">
                    {item.title}
                  </div>
                </div>
                <span className="text-sm font-extrabold text-slate-900 font-mono-num shrink-0">
                  {formatPriceKrw(item.price_krw)}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
