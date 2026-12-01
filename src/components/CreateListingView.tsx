import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CAMPUS_SAFE_ZONES,
  GENERATED_IMAGES,
  resolveListingImageUrl,
  type Listing,
} from '../lib/supabase';
import SmartImage from './SmartImage';

interface CreateListingViewProps {
  defaultSellerName: string;
  onCancel: () => void;
  onSubmitListing: (payload: {
    title: string;
    price_krw: number;
    category: string;
    seller_name: string;
    campus_zone: string;
    urgency_badge: string;
    image_url: string;
  }) => Promise<{ ok: boolean; error?: string }>;
}

const CREATE_CATEGORIES = ['교재', '전공교구', '전자제품', '의류'] as const;

const CONDITION_BADGES = [
  { label: '상태최상', sub: '실습 1~2회 사용' },
  { label: '급처', sub: '빠른 직거래 희망' },
  { label: '네고가능', sub: '가격 제안 환영' },
  { label: '판매중', sub: '정상 작동 보장' },
] as const;

const FREE_PERIOD_SLOTS = [
  '화요일 점심 (12:00 ~ 13:00)',
  '수요일 3~4교시 공강 (13:30 ~ 15:00)',
  '목요일 오전 공강 (10:30 ~ 12:00)',
  '금요일 하교 전 (16:00 ~ 17:30)',
] as const;

const PRESET_PHOTOS = [
  { label: '버니어 캘리퍼스/회로키트', url: GENERATED_IMAGES.vernierCalipers },
  { label: '공학수학 교재 + 노트', url: GENERATED_IMAGES.engineeringMath },
  { label: '제도판 & T자 세트', url: GENERATED_IMAGES.draftingSet },
  { label: 'TI-84 공학용 계산기', url: GENERATED_IMAGES.ti84Calculator },
  { label: '카시오 공학용 계산기', url: GENERATED_IMAGES.casioCalculator },
  { label: '인하공전 돕바/과잠', url: GENERATED_IMAGES.varsityJacket },
] as const;

export default function CreateListingView({
  defaultSellerName,
  onCancel,
  onSubmitListing,
}: CreateListingViewProps) {
  const [title, setTitle] = useState('');
  const [priceInput, setPriceInput] = useState('35000');
  const [category, setCategory] = useState<string>('전공교구');
  const [sellerName, setSellerName] = useState(defaultSellerName || '김철수');
  const [campusZone, setCampusZone] = useState<string>(CAMPUS_SAFE_ZONES[1].shortName);
  const [urgencyBadge, setUrgencyBadge] = useState<string>('상태최상');
  const [imageUrl, setImageUrl] = useState<string>(GENERATED_IMAGES.vernierCalipers);
  const [acceptOffers, setAcceptOffers] = useState(true);
  const [selectedSlots, setSelectedSlots] = useState<string[]>([
    FREE_PERIOD_SLOTS[0],
    FREE_PERIOD_SLOTS[1],
  ]);
  const [description, setDescription] = useState(
    '지난 학기 전공 실습 때 2회 정도 조심스럽게 사용했습니다. 상태 깨끗하고 보관 케이스 동봉되어 있습니다.'
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const toggleSlot = (slot: string) => {
    setSelectedSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedTitle = title.trim();
    const numericPrice = parseInt(priceInput.replace(/[^0-9]/g, ''), 10);

    if (!trimmedTitle) {
      setErrorMsg('물품명을 입력해 주세요.');
      return;
    }
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      setErrorMsg('올바른 판매 희망 가격(숫자)을 입력해 주세요.');
      return;
    }

    setSubmitting(true);
    const result = await onSubmitListing({
      title: trimmedTitle,
      price_krw: numericPrice,
      category,
      seller_name: sellerName.trim() || defaultSellerName || '인증 학우',
      campus_zone: campusZone,
      urgency_badge: urgencyBadge,
      image_url:
        imageUrl.trim() || resolveListingImageUrl(null, category, trimmedTitle),
    });
    setSubmitting(false);

    if (!result.ok && result.error) {
      setErrorMsg(result.error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Header Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 px-4 py-3.5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <X className="w-4 h-4" />
          <span>닫기</span>
        </button>

        <h1 className="text-base font-bold text-slate-900">물품 등록 (Create Listing)</h1>

        <button
          type="submit"
          disabled={submitting}
          className="h-10 px-5 rounded-xl bg-[#FF5733] hover:bg-[#e54927] disabled:opacity-60 text-white text-sm font-bold transition-colors cursor-pointer"
        >
          {submitting ? '저장 중...' : '완료'}
        </button>
      </div>

      {/* Category Suggestion Banner */}
      <div className="rounded-2xl bg-[#F4F3FF] border border-indigo-100 p-4 flex items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-[#4840E5] mt-0.5 shrink-0" />
          <div>
            <div className="text-xs font-bold text-[#4840E5]">스마트 카테고리 매칭</div>
            <p className="text-xs text-slate-600 mt-0.5">
              선택한 사진과 품목에 맞춰 <strong className="text-slate-900">{category}</strong> 카테고리로 자동 분류됩니다.
            </p>
          </div>
        </div>
        <span className="text-xs font-semibold text-[#4840E5] shrink-0">자동 태깅</span>
      </div>

      {errorMsg && (
        <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 flex items-center gap-2 text-xs font-medium text-red-700">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Photos + Core Item Info */}
        <div className="lg:col-span-6 space-y-4">
          {/* Photo Picker */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900">실물 사진 선택</span>
              <span className="text-xs font-semibold text-[#FF5733]">필수 1장 이상</span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="relative aspect-[4/3] rounded-xl overflow-hidden border-2 border-[#4840E5] bg-slate-100">
                <SmartImage
                  src={imageUrl}
                  category={category}
                  title={title}
                  alt="대표 사진 미리보기"
                />
                <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded bg-[#4840E5] text-white text-[10px] font-bold">
                  대표사진
                </span>
              </div>

              <div className="col-span-2 grid grid-cols-3 gap-2">
                {PRESET_PHOTOS.map((preset) => {
                  const selected = imageUrl === preset.url;
                  return (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setImageUrl(preset.url)}
                      title={preset.label}
                      className={`relative aspect-[4/3] rounded-xl overflow-hidden border transition-all cursor-pointer ${
                        selected
                          ? 'border-[#FF5733] ring-2 ring-[#FF5733]/30'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <SmartImage
                        src={preset.url}
                        category={category}
                        alt={preset.label}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="block">
              <span className="text-xs font-medium text-slate-500 flex items-center gap-1.5 mb-1">
                <Camera className="w-3.5 h-3.5" />
                직접 이미지 URL 입력 (선택사항)
              </span>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://... 또는 위 추천 실물 사진 선택"
                className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </label>
          </div>

          {/* Item Details Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4">
            <label className="block">
              <span className="block text-xs font-bold text-slate-700 mb-1.5">
                거래 품목 카테고리
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {CREATE_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`h-10 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      category === cat
                        ? 'bg-[#4840E5] text-white border-[#4840E5]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </label>

            <label className="block">
              <span className="block text-xs font-bold text-slate-700 mb-1.5">
                물품명
              </span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="예: 항공기계과 정밀 버니어 캘리퍼스 & 회로키트"
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-xs font-bold text-slate-700 mb-1.5">
                  판매 희망 가격 (KRW)
                </span>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-[#4840E5]">
                    ₩
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    required
                    value={priceInput}
                    onChange={(e) => setPriceInput(e.target.value)}
                    className="w-full h-11 pl-8 pr-12 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold font-mono-num text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    원
                  </span>
                </div>
              </label>

              <label className="block">
                <span className="block text-xs font-bold text-slate-700 mb-1.5">
                  판매자 표시 이름
                </span>
                <input
                  type="text"
                  required
                  value={sellerName}
                  onChange={(e) => setSellerName(e.target.value)}
                  placeholder="예: 김철수 또는 항공기계 '23"
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                />
              </label>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-200/70 px-4 py-3">
              <div>
                <div className="text-xs font-bold text-slate-900">
                  인하공전 학우 가격 제안(네고) 받기
                </div>
                <div className="text-[11px] text-slate-500">
                  합리적인 선에서 제안 알림 수신
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={acceptOffers}
                onClick={() => setAcceptOffers((v) => !v)}
                className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                  acceptOffers ? 'bg-[#FF5733]' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    acceptOffers ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div>
              <span className="block text-xs font-bold text-slate-700 mb-1.5">
                물품 상태 / 뱃지
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {CONDITION_BADGES.map((cond) => {
                  const active = urgencyBadge === cond.label;
                  return (
                    <button
                      key={cond.label}
                      type="button"
                      onClick={() => setUrgencyBadge(cond.label)}
                      className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#4840E5] text-white border-[#4840E5]'
                          : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <div className="text-xs font-bold">{cond.label}</div>
                      <div
                        className={`text-[10px] mt-0.5 ${
                          active ? 'text-indigo-100' : 'text-slate-500'
                        }`}
                      >
                        {cond.sub}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Safe Zones + Free Period Slots + Description */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3.5">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#4840E5]" />
              <h2 className="text-sm font-bold text-slate-900">
                인하공전 공식 안전거래 구역 선택
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              캠퍼스 내 CCTV가 완비된 교내 안전 부스 위주로 직거래합니다.
            </p>

            <div className="space-y-2">
              {CAMPUS_SAFE_ZONES.map((zone) => {
                const selected = campusZone === zone.shortName;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setCampusZone(zone.shortName)}
                    className={`w-full text-left rounded-xl p-3 border flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#4840E5] bg-[#F4F3FF]'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          selected ? 'text-[#4840E5]' : 'text-slate-300'
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {zone.name}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">{zone.note}</div>
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-[#4840E5] shrink-0">
                      {zone.tag}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800 inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#FF5733]" />
                  나의 직거래 가능 공강 시간대
                </span>
                <span className="font-semibold text-[#4840E5]">
                  {selectedSlots.length}개 선택됨
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {FREE_PERIOD_SLOTS.map((slot) => {
                  const active = selectedSlots.includes(slot);
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => toggleSlot(slot)}
                      className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#4840E5] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-2">
            <label className="block">
              <span className="block text-sm font-bold text-slate-900 mb-2">
                상세 설명
              </span>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              />
            </label>
          </div>

          <div className="rounded-2xl bg-[#F4F3FF] border border-indigo-100 p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#4840E5] mt-0.5 shrink-0" />
            <p className="text-xs text-slate-600 leading-relaxed">
              <strong className="text-slate-900">인하공전 학생 전용 안심망:</strong> 인증된 교내 재학생 및 교직원에게만 판매 정보가 노출되며 외부인의 무단 열람이 차단됩니다.
            </p>
          </div>
        </div>
      </div>
    </form>
  );
}

export type CreateListingSubmitPayload = Parameters<
  CreateListingViewProps['onSubmitListing']
>[0];
export type { Listing };
