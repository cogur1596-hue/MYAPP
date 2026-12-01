import { useState } from 'react';
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  GraduationCap,
  Heart,
  Info,
  MapPin,
  Navigation,
  Share2,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import {
  CAMPUS_SAFE_ZONES,
  formatPriceKrw,
  formatRelativeKoreanTime,
  type Listing,
} from '../lib/supabase';
import SmartImage from './SmartImage';

interface ListingDetailViewProps {
  listing: Listing;
  isLiked: boolean;
  onToggleLike: (id: string) => void;
  onBack: () => void;
  onReserveChat: (listing: Listing, selectedZone: string) => void;
}

export default function ListingDetailView({
  listing,
  isLiked,
  onToggleLike,
  onBack,
  onReserveChat,
}: ListingDetailViewProps) {
  const initialZone =
    CAMPUS_SAFE_ZONES.find(
      (z) =>
        listing.campus_zone &&
        (z.name.includes(listing.campus_zone) ||
          listing.campus_zone.includes(z.shortName))
    )?.name ?? CAMPUS_SAFE_ZONES[1].name;

  const [selectedZone, setSelectedZone] = useState<string>(initialZone);
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    try {
      await navigator.clipboard?.writeText(
        `${listing.title} (${formatPriceKrw(listing.price_krw)}) - 인하공전 마켓`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Back Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>마켓 목록으로</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>{copied ? '링크 복사됨' : '공유'}</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Image + Seller Profile */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-sm">
            <SmartImage
              src={listing.image_url}
              category={listing.category}
              title={listing.title}
              alt={listing.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-xl bg-slate-900/75 text-white text-xs font-medium backdrop-blur-sm">
              캠퍼스 대면 안심매물
            </div>
            {listing.urgency_badge && (
              <div className="absolute top-3 left-3 px-3 py-1 rounded-xl bg-[#FF5733] text-white text-xs font-semibold shadow-sm">
                {listing.urgency_badge}
              </div>
            )}
          </div>

          {/* Seller Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-[#4840E5] font-bold text-base flex items-center justify-center shrink-0">
                  {(listing.seller_name || '학').slice(0, 2)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-slate-900">
                      {listing.seller_name || '인증 학우'}
                    </span>
                    <span className="text-xs font-semibold text-[#4840E5]">
                      재학생 인증
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    인하공업전문대학 · 직거래 완료 14회
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="inline-flex items-center gap-1 text-xs font-bold text-[#FF5733]">
                  <GraduationCap className="w-4 h-4" />
                  <span>매너 학점 A+</span>
                </div>
                <div className="text-xs font-mono-num text-slate-500 mt-0.5">
                  4.4 / 4.5
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 text-[#4840E5] font-medium">
                <ShieldCheck className="w-4 h-4" />
                인하공전 동문인증 완료
              </span>
              <span>응답률 98% · 보통 10분 이내</span>
            </div>
          </div>

          {/* Interest Notice */}
          <div className="rounded-2xl bg-[#FFF6EE] border border-amber-200/70 p-4 flex items-start gap-3">
            <Zap className="w-4 h-4 text-[#FF5733] mt-0.5 shrink-0" />
            <div className="text-xs text-slate-700 leading-relaxed">
              <strong className="font-bold text-slate-900">실시간 관심 집중 매물</strong>
              <p className="mt-0.5">
                현재 <strong className="text-[#FF5733]">4명</strong>의 학우가 찜하고 공강 약속을 조율하고 있습니다.
              </p>
            </div>
          </div>
        </div>

        {/* Right Info + Safe Zone Selector + Reservation CTA */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-[#4840E5]">
                {listing.category || '캠퍼스 매물'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{formatRelativeKoreanTime(listing.created_at)} 등록</span>
              <span aria-hidden="true">·</span>
              <span>{listing.campus_zone || '교내 직거래'}</span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug text-balance">
              {listing.title}
            </h1>

            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono-num">
              {formatPriceKrw(listing.price_krw)}
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              지난 학기 전공 수업에서 소중하게 사용했던 물품입니다. 상태 깨끗하며, 공강 시간에{' '}
              <strong className="text-slate-900">{listing.campus_zone || '7호관 로비'}</strong>{' '}
              인근에서 직접 상태 확인 후 바로 거래 가능합니다.
            </p>

            <div className="grid grid-cols-3 gap-2 pt-2 text-xs">
              <div className="rounded-xl bg-slate-50 border border-slate-200/70 px-3 py-2.5 text-center font-medium text-slate-700">
                교내 대면 확인
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200/70 px-3 py-2.5 text-center font-medium text-slate-700">
                동문 안심거래
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200/70 px-3 py-2.5 text-center font-medium text-slate-700">
                공강 시간 조율
              </div>
            </div>
          </div>

          {/* Official Safe Zone Selection */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#4840E5]" />
                <h2 className="text-base font-bold text-slate-900">
                  인하공전 공식 안전거래 구역
                </h2>
              </div>
              <span className="text-xs font-semibold text-[#4840E5]">CCTV 안심존</span>
            </div>
            <p className="text-xs text-slate-500">
              학우들이 가장 많이 거래하고 치안이 확보된 캠퍼스 권장 장소를 선택하세요.
            </p>

            <div className="space-y-2">
              {CAMPUS_SAFE_ZONES.slice(0, 4).map((zone) => {
                const isSelected = selectedZone === zone.name;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setSelectedZone(zone.name)}
                    className={`w-full text-left rounded-2xl p-3.5 border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                      isSelected
                        ? 'border-[#4840E5] bg-[#F4F3FF]'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      {isSelected ? (
                        <CheckCircle2 className="w-5 h-5 text-[#4840E5] mt-0.5 shrink-0" />
                      ) : (
                        <MapPin className="w-5 h-5 text-slate-400 mt-0.5 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 truncate">
                          {zone.name}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 truncate">
                          {zone.note}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#4840E5] whitespace-nowrap shrink-0">
                      {isSelected ? zone.tag : zone.walkTime}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Campus Map Visual Card */}
            <div className="rounded-2xl bg-gradient-to-br from-slate-100 via-indigo-50 to-sky-50 border border-slate-200 p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#4840E5] text-white flex items-center justify-center shrink-0">
                  <Navigation className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs text-slate-500">선택된 미팅 스팟</div>
                  <div className="text-sm font-bold text-slate-900 truncate">
                    {selectedZone}
                  </div>
                </div>
              </div>
              <span className="text-xs font-medium text-slate-500 shrink-0">
                미추홀구 인하로 100
              </span>
            </div>
          </div>

          {/* Safety Policy Notice */}
          <div className="rounded-2xl bg-slate-100/80 px-4 py-3 flex items-start gap-2.5 text-xs text-slate-600">
            <Info className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" />
            <span>
              인하공전 마켓은 외부인 출입이 통제되는 학내 직거래를 권장하며 사기 거래 신고 시 학사처와 연동됩니다.
            </span>
          </div>

          {/* Action CTA Row */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onToggleLike(listing.id)}
              className={`min-h-[48px] px-4 rounded-xl border flex items-center gap-2 text-sm font-semibold transition-colors cursor-pointer ${
                isLiked
                  ? 'border-[#FF5733] bg-orange-50 text-[#FF5733]'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-[#FF5733]' : ''}`} />
              <span className="tabular-nums">{isLiked ? 19 : 18}</span>
            </button>

            <div className="flex-1 min-w-0">
              <div className="text-[11px] text-slate-500">희망 판매가</div>
              <div className="text-lg font-extrabold text-slate-900 font-mono-num truncate">
                {formatPriceKrw(listing.price_krw)}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onReserveChat(listing, selectedZone)}
              className="h-12 px-5 rounded-xl bg-[#4840E5] hover:bg-indigo-700 text-white text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>공강 직거래 예약하기</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
