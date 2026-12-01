import { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Clock,
  Footprints,
  GraduationCap,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { formatPriceKrw, type Listing } from '../lib/supabase';
import SmartImage from './SmartImage';

interface ProfileTrustViewProps {
  studentName: string;
  department: string;
  emailPrefix: string;
  listings: Listing[];
  likedIds: string[];
  onSelectListing: (listing: Listing) => void;
  onReverify: () => void;
}

const REVIEWS = [
  {
    id: 'r1',
    dept: '항공기계과 23학번',
    zone: '7호관 로비 직거래 · 2일 전',
    text: '공강 시간에 7호관 로비에서 시간 딱 맞춰 나와주셔서 수업 전에 바로 거래했습니다! 교재 상태도 최고예요.',
    item: '토익 정기시험 실전 1000제 LC',
  },
  {
    id: 'r2',
    dept: '실내건축디자인과 24학번',
    zone: '학생회관 매점 앞 · 5일 전',
    text: '친절하시고 전공 팁도 잘 설명해주셨어요. 믿고 거래할 수 있는 학우님입니다.',
    item: 'C언어 콘서트 개정판',
  },
  {
    id: 'r3',
    dept: '컴퓨터정보공학과 22학번',
    zone: '도서관 1층 나눔존 · 1주 전',
    text: '필기가 정말 정갈하게 잘 되어 있어서 중간고사 공부할 때 큰 도움 받았습니다. 감사해요!',
    item: '데이터베이스 배움터',
  },
] as const;

export default function ProfileTrustView({
  studentName,
  department,
  emailPrefix,
  listings,
  likedIds,
  onSelectListing,
  onReverify,
}: ProfileTrustViewProps) {
  const [activeTab, setActiveTab] = useState<'sales' | 'likes' | 'reviews'>('sales');

  const mySales = useMemo(() => {
    const matched = listings.filter(
      (item) => (item.seller_name ?? '').trim() === studentName.trim()
    );
    return matched.length > 0 ? matched : listings.slice(0, 2);
  }, [listings, studentName]);

  const myLiked = useMemo(
    () => listings.filter((item) => likedIds.includes(item.id)),
    [listings, likedIds]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Verified Student Card + Manner GPA */}
      <div className="lg:col-span-5 space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-indigo-100 text-[#4840E5] font-extrabold text-lg flex items-center justify-center shrink-0">
                {studentName.slice(0, 2)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900">{studentName}</h2>
                  <span className="text-xs font-semibold text-[#4840E5]">재학생</span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {department} · 학번 {emailPrefix.slice(0, 4)}****
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onReverify}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              인증 변경
            </button>
          </div>

          {/* Digital Student Card */}
          <div className="rounded-2xl bg-gradient-to-br from-[#4840E5] to-indigo-700 text-white p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-medium text-indigo-100">
                <Award className="w-4 h-4" />
                <span>인하공업전문대학 학생증</span>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-[#FF5733] text-[11px] font-bold text-white">
                동문 100% 안심인증
              </span>
            </div>

            <div className="flex items-end justify-between gap-2">
              <div>
                <div className="text-lg font-bold">재학생 인증 완료</div>
                <div className="text-xs text-indigo-200 mt-0.5">
                  인증 메일: {emailPrefix}@itc.ac.kr
                </div>
              </div>
              <span className="text-xs font-mono-num text-indigo-100 bg-white/15 px-2.5 py-1 rounded-lg">
                검증됨
              </span>
            </div>
          </div>
        </div>

        {/* Campus Manner GPA Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Star className="w-4 h-4 fill-[#FF5733] text-[#FF5733]" />
              <span>캠퍼스 매너학점</span>
            </div>
            <span className="text-xs font-bold text-[#FF5733]">A+ 등급</span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 font-mono-num">
              4.35
            </span>
            <span className="text-sm text-slate-400 font-mono-num">/ 4.5</span>
          </div>

          <div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div className="h-full w-[96%] rounded-full bg-gradient-to-r from-[#4840E5] via-indigo-500 to-[#FF5733]" />
            </div>
            <div className="mt-1.5 flex justify-between text-[11px] font-mono-num text-slate-400">
              <span>F (0.0)</span>
              <span>B (3.0)</span>
              <span>A (4.0)</span>
              <span className="font-bold text-[#FF5733]">A+ (4.5)</span>
            </div>
          </div>

          <p className="text-xs text-slate-600 flex items-center gap-1.5">
            <GraduationCap className="w-4 h-4 text-[#4840E5]" />
            <span>
              상위 <strong className="text-[#FF5733]">3%</strong> 인하공전 모범 거래자 학우입니다
            </span>
          </p>

          <div className="pt-2 border-t border-slate-100 space-y-2.5">
            <div className="text-xs font-bold text-slate-700">동문들이 인정한 배지</div>
            {[
              {
                icon: Clock,
                title: '10분 내 칼약속 준수',
                sub: '수업 전후 약속 시각을 정확히 지켜요',
                count: '42회',
              },
              {
                icon: Footprints,
                title: '강의실 앞까지 찾아가는 친절함',
                sub: '구매자 위치를 배려해 직접 전달해요',
                count: '18회',
              },
              {
                icon: BookOpen,
                title: '새 책 수준의 깔끔한 관리',
                sub: '필기 흔적 및 손상이 적어 바로 수업 가능',
                count: '29회',
              },
            ].map((badge) => {
              const Icon = badge.icon;
              return (
                <div
                  key={badge.title}
                  className="rounded-xl bg-[#F6F7FB] px-3.5 py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-white text-[#4840E5] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {badge.title}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {badge.sub}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-extrabold text-[#4840E5] font-mono-num shrink-0">
                    {badge.count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right Column: Tabs for Sales, Liked, Reviews */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4">
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveTab('sales')}
            className={`py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              activeTab === 'sales'
                ? 'bg-white text-[#4840E5] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            판매 내역 ({mySales.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('likes')}
            className={`py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              activeTab === 'likes'
                ? 'bg-white text-[#4840E5] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            찜한 매물 ({myLiked.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className={`py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              activeTab === 'reviews'
                ? 'bg-white text-[#4840E5] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            받은 후기 ({REVIEWS.length})
          </button>
        </div>

        {activeTab === 'sales' && (
          <div className="space-y-3">
            {mySales.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectListing(item)}
                className="w-full text-left rounded-2xl border border-slate-200/80 hover:border-indigo-300 p-3.5 flex items-center gap-3.5 transition-colors cursor-pointer"
              >
                <div className="w-20 h-16 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                  <SmartImage
                    src={item.image_url}
                    category={item.category}
                    title={item.title}
                    alt={item.title}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-slate-500">
                    {item.campus_zone || '교내 직거래'} · {item.seller_name}
                  </div>
                  <div className="text-sm font-bold text-slate-900 truncate mt-0.5">
                    {item.title}
                  </div>
                  <div className="text-sm font-extrabold text-[#4840E5] font-mono-num mt-1">
                    {formatPriceKrw(item.price_krw)}
                  </div>
                </div>
                {item.urgency_badge && (
                  <span className="text-xs font-semibold text-[#FF5733] shrink-0">
                    {item.urgency_badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}

        {activeTab === 'likes' && (
          <div className="space-y-3">
            {myLiked.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500">
                아직 찜한 매물이 없습니다. 홈 마켓에서 하트를 눌러 저장해 보세요.
              </div>
            ) : (
              myLiked.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectListing(item)}
                  className="w-full text-left rounded-2xl border border-slate-200/80 hover:border-indigo-300 p-3.5 flex items-center gap-3.5 transition-colors cursor-pointer"
                >
                  <div className="w-20 h-16 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                    <SmartImage
                      src={item.image_url}
                      category={item.category}
                      title={item.title}
                      alt={item.title}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs text-slate-500">
                      {item.campus_zone} · {item.seller_name}
                    </div>
                    <div className="text-sm font-bold text-slate-900 truncate mt-0.5">
                      {item.title}
                    </div>
                    <div className="text-sm font-extrabold text-slate-900 font-mono-num mt-1">
                      {formatPriceKrw(item.price_krw)}
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-3">
            {REVIEWS.map((review) => (
              <div
                key={review.id}
                className="rounded-2xl bg-[#F6F7FB] border border-slate-200/60 p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-slate-900">{review.dept}</div>
                    <div className="text-[11px] text-slate-500">{review.zone}</div>
                  </div>
                  <div className="flex items-center gap-0.5 text-[#FF5733]">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="w-3.5 h-3.5 fill-[#FF5733]" />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">“{review.text}”</p>
                <div className="text-[11px] font-medium text-[#4840E5] inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{review.item}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
