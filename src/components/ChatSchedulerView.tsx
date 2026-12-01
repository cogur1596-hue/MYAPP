import { useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { formatPriceKrw, type Listing } from '../lib/supabase';
import SmartImage from './SmartImage';

interface ChatSchedulerViewProps {
  listing: Listing;
  preferredZone?: string;
  currentUserName: string;
  onOpenListing: (listing: Listing) => void;
}

interface ChatMessage {
  id: string;
  sender: 'seller' | 'me';
  text: string;
  time: string;
}

const TIME_SUGGESTIONS = [
  '수요일 12:30 (7호관 로비)',
  '목요일 11:00 (학생회관 앞)',
  '금요일 13:30 (도서관 앞)',
] as const;

export default function ChatSchedulerView({
  listing,
  preferredZone,
  currentUserName,
  onOpenListing,
}: ChatSchedulerViewProps) {
  const activeZone = preferredZone || listing.campus_zone || '7호관 종합관 1층 메인 로비';
  const [selectedTime, setSelectedTime] = useState<string>(
    `수요일 12:30 (${activeZone})`
  );
  const [appointmentConfirmed, setAppointmentConfirmed] = useState(true);
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      sender: 'seller',
      text: `안녕하세요 학우님! 수요일 3교시 끝나고 ${activeZone} 어떠세요? 실습 끝나고 바로 건네드릴 수 있습니다 :)`,
      time: '오후 1:15',
    },
    {
      id: 'm2',
      sender: 'me',
      text: '네 좋습니다! 그때 뵙겠습니다. 실물 상태 확인 후 바로 송금드릴게요!',
      time: '오후 1:18',
    },
    {
      id: 'm3',
      sender: 'seller',
      text: '구성품 빠짐없이 다 챙겨갈게요! 공강 시간에 뵙겠습니다!',
      time: '오후 1:21',
    },
  ]);

  const sendMessage = (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;
    const now = new Date();
    const formattedTime = now.toLocaleTimeString('ko-KR', {
      hour: 'numeric',
      minute: '2-digit',
    });
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        sender: 'me',
        text: trimmed,
        time: formattedTime,
      },
    ]);
    setInputText('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(inputText);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Active Listing + Schedule Confirmation */}
      <div className="lg:col-span-5 space-y-4">
        <button
          type="button"
          onClick={() => onOpenListing(listing)}
          className="w-full text-left bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center gap-3.5 hover:border-indigo-300 transition-colors cursor-pointer"
        >
          <div className="w-18 h-18 rounded-xl overflow-hidden bg-slate-100 shrink-0">
            <SmartImage
              src={listing.image_url}
              category={listing.category}
              title={listing.title}
              alt={listing.title}
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-bold text-[#FF5733]">거래 예약중</span>
              <span className="text-slate-300">·</span>
              <span className="text-slate-600 truncate">
                {listing.seller_name || '인증 학우'}
              </span>
            </div>
            <h2 className="text-sm font-bold text-slate-900 truncate mt-0.5">
              {listing.title}
            </h2>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-base font-extrabold text-[#FF5733] font-mono-num">
                {formatPriceKrw(listing.price_krw)}
              </span>
              <span className="text-[11px] font-semibold text-[#4840E5]">매너 A+</span>
            </div>
          </div>
        </button>

        {/* Auto-Matched Free Period Card */}
        <div className="rounded-2xl bg-[#F4F3FF] border border-indigo-100 p-4 space-y-3">
          <div className="flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-[#4840E5] mt-0.5 shrink-0" />
            <div>
              <div className="text-xs font-bold text-slate-900">
                공강 시간표 자동 매칭 완료
              </div>
              <p className="text-xs text-slate-600 mt-1">
                두 분의 공통 공강:{' '}
                <strong className="text-[#4840E5]">{selectedTime}</strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {TIME_SUGGESTIONS.map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => {
                  setSelectedTime(slot);
                  setAppointmentConfirmed(true);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  selectedTime === slot
                    ? 'bg-[#FF5733] text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {slot}
              </button>
            ))}
          </div>
        </div>

        {/* Confirmed Meeting Summary Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <CheckCircle2 className="w-4 h-4 text-[#FF5733]" />
              <span>인하공전 안심 직거래 예약 확정</span>
            </div>
            <span className="text-xs font-bold text-[#4840E5]">
              {appointmentConfirmed ? 'D-Day' : '대기'}
            </span>
          </div>

          <div className="rounded-xl bg-gradient-to-r from-slate-800 to-slate-700 text-white p-4 flex items-center gap-2.5">
            <MapPin className="w-4 h-4 text-[#FF5733] shrink-0" />
            <div className="text-xs font-semibold">
              {activeZone} (CCTV 세이프존)
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> 거래 일시
              </span>
              <span className="font-semibold text-slate-900">{selectedTime}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" /> 인증 상태
              </span>
              <span className="font-semibold text-[#4840E5]">
                양측 학생증 대면인증 대기 ({currentUserName})
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-red-50 border border-red-100 p-3 flex items-start gap-2 text-[11px] text-red-700">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              약속 시간 10분 초과 노쇼 시 매너학점 페널티(-0.5점) 및 캠퍼스 장터 7일 이용 정지가 부과됩니다.
            </span>
          </div>

          <button
            type="button"
            onClick={() =>
              sendMessage(`[약속 확정] ${selectedTime}에 ${activeZone}에서 뵙겠습니다!`)
            }
            className="w-full h-11 rounded-xl bg-[#4840E5] hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Calendar className="w-4 h-4" />
            <span>채팅방에 약속 알림 보내기</span>
          </button>
        </div>
      </div>

      {/* Right Column: Interactive Chat Stream */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 flex flex-col h-[620px] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              {listing.seller_name || '학우'}님과의 직거래 채팅
            </h3>
            <p className="text-[11px] text-slate-500">
              인하공전 안심 세이프존 가동 중 · 외부 연락처는 자동 필터링됩니다
            </p>
          </div>
          <span className="text-xs font-semibold text-[#4840E5]">실시간 연결</span>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#F9FAFD]">
          <div className="text-center text-[11px] text-slate-400">
            오늘 공강 스케줄러 매칭됨
          </div>

          {messages.map((msg) => {
            const isMe = msg.sender === 'me';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                {!isMe && (
                  <span className="text-[11px] font-semibold text-slate-500 mb-1">
                    {listing.seller_name || '학우'}
                  </span>
                )}
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    isMe
                      ? 'bg-[#4840E5] text-white rounded-br-sm'
                      : 'bg-white border border-slate-200/80 text-slate-800 rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[10px] text-slate-400 mt-1">{msg.time}</span>
              </div>
            );
          })}
        </div>

        {/* Quick Reply Chips + Input */}
        <div className="border-t border-slate-100 p-3.5 space-y-2.5 bg-white">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {[
              '12:30 출발 알림',
              `${activeZone} 도착했어요`,
              '현장 확인 후 계좌 송금 완료',
            ].map((quick) => (
              <button
                key={quick}
                type="button"
                onClick={() => sendMessage(quick)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-indigo-50 hover:text-[#4840E5] text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                {quick}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="메시지를 입력하세요..."
              className="flex-1 h-11 px-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
            />
            <button
              type="submit"
              aria-label="전송"
              className="w-11 h-11 rounded-xl bg-[#4840E5] hover:bg-indigo-700 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
