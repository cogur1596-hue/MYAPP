import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Lock,
  Mail,
  MapPin,
  Plane,
  QrCode,
  Send,
  ShieldCheck,
} from 'lucide-react';

interface OnboardingViewProps {
  initialName: string;
  onComplete: (studentInfo: {
    sellerName: string;
    department: string;
    emailPrefix: string;
  }) => void;
}

const DEPARTMENTS = [
  '컴퓨터정보공학과',
  '항공기계과',
  '항공운항과',
  '실내건축디자인과',
  '메카트로닉스공학과',
  '전자공학과',
];

export default function OnboardingView({
  initialName,
  onComplete,
}: OnboardingViewProps) {
  const [emailPrefix, setEmailPrefix] = useState('20231204');
  const [studentName, setStudentName] = useState(initialName || '비룡이24');
  const [department, setDepartment] = useState('컴퓨터정보공학과');
  const [codeSent, setCodeSent] = useState(false);
  const [authCode, setAuthCode] = useState('');
  const [verified, setVerified] = useState(false);
  const [idCardUploaded, setIdCardUploaded] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleSendCode = (e: FormEvent) => {
    e.preventDefault();
    if (!emailPrefix.trim()) {
      setStatusMessage('학번 또는 웹메일 아이디를 입력해 주세요.');
      return;
    }
    setCodeSent(true);
    setAuthCode('482910');
    setStatusMessage(`${emailPrefix.trim()}@itc.ac.kr 로 인증번호(482910)를 발송했습니다.`);
  };

  const handleVerifyCode = () => {
    if (!authCode.trim()) {
      setStatusMessage('인증번호 6자리를 입력해 주세요.');
      return;
    }
    setVerified(true);
    setStatusMessage('인하공전 재학생 웹메일 인증이 완료되었습니다.');
  };

  const handleMobileIdCapture = () => {
    setIdCardUploaded(true);
    setVerified(true);
    setStatusMessage('모바일 학생증 QR 확인이 완료되었습니다.');
  };

  const handleStart = () => {
    onComplete({
      sellerName: studentName.trim() || '비룡이24',
      department,
      emailPrefix: emailPrefix.trim() || '20231204',
    });
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] py-8 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Hero / Brand Assurance Column */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FF5733] text-white text-xs font-semibold mb-6">
            <Plane className="w-3.5 h-3.5" />
            <span>항공 · 공학 캠퍼스 직거래</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 leading-snug text-balance">
            인하공전 학우들만의
            <span className="block text-[#4840E5] mt-1">안심 캠퍼스 마켓</span>
          </h1>
          <p className="mt-3 text-sm text-slate-600 leading-relaxed">
            오직 인하공업전문대학 재학생 및 졸업생만 이용 가능한 교내 직거래 커뮤니티입니다.
          </p>

          <div className="mt-6 rounded-2xl bg-[#F4F3FF] border border-indigo-100 p-4 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#4840E5]">
                안전지대 100% <span className="font-normal text-slate-500">· 사기/외부인 차단</span>
              </div>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                외부인 차단 · 100% 동문 인증 · 교내 CCTV 안전부스 중심 직거래
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-amber-50/70 border border-amber-200/70 p-4 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900">
                교내 직거래 안심스팟 자동 매칭
              </div>
              <p className="mt-1 text-xs text-slate-600">
                본관 로비 · 7호관 매점 앞 · 3호관 실습실 · 도서관 앞
              </p>
            </div>
          </div>
        </div>

        {/* Right Verification Form Column */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                학우 인증 방식을 선택해주세요
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                인증 정보는 등록 시 판매자 프로필({studentName})에 자동 연결됩니다.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#FF5733] whitespace-nowrap shrink-0">
              필수 인증
            </span>
          </div>

          {/* Profile Identity Quick Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
            <label className="block">
              <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                표시 이름 (판매자명)
              </span>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="예: 김철수 또는 비룡이24"
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                소속 학과
              </span>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Method 1: @itc.ac.kr Webmail */}
          <form
            onSubmit={handleSendCode}
            className="rounded-2xl border border-slate-200 p-4 sm:p-5 bg-slate-50/60"
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Mail className="w-4 h-4 text-[#4840E5]" />
                <span>인하공전 웹메일로 3초 인증</span>
              </div>
              <span className="text-xs font-semibold text-[#4840E5]">가장 빠름</span>
            </div>

            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3.5 h-12">
              <input
                type="text"
                value={emailPrefix}
                onChange={(e) => setEmailPrefix(e.target.value)}
                placeholder="학번 또는 아이디"
                className="flex-1 min-w-0 bg-transparent text-sm text-slate-900 focus:outline-none"
              />
              <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg whitespace-nowrap shrink-0">
                @itc.ac.kr
              </span>
            </div>

            {codeSent && (
              <div className="mt-3 flex items-center gap-2">
                <input
                  type="text"
                  value={authCode}
                  onChange={(e) => setAuthCode(e.target.value)}
                  placeholder="인증번호 6자리"
                  className="flex-1 h-11 px-3.5 rounded-xl bg-white border border-slate-200 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={handleVerifyCode}
                  className="h-11 px-4 rounded-xl bg-[#4840E5] hover:bg-indigo-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  인증 확인
                </button>
              </div>
            )}

            <button
              type="submit"
              className="mt-3 w-full h-12 rounded-xl bg-[#FF5733] hover:bg-[#e54927] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{codeSent ? '인증번호 다시 받기' : '인증번호 받기'}</span>
            </button>
          </form>

          {/* Divider */}
          <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
            <div className="h-px flex-1 bg-slate-200" />
            <span>또는 간편 인증</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          {/* Method 2: Mobile Student ID Capture */}
          <div className="rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-[#4840E5] flex items-center justify-center shrink-0">
                <QrCode className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-[#4840E5]" />
                  <span>모바일 학생증 간편 캡처 인증</span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  인하공전 포털 앱 모바일 학생증 QR 캡처본 업로드
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleMobileIdCapture}
              className={`h-11 px-4 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                idCardUploaded
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
              }`}
            >
              {idCardUploaded ? 'QR 인증 완료' : '학생증 업로드'}
            </button>
          </div>

          {statusMessage && (
            <div className="mt-4 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 flex items-center gap-2 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}

          <div className="mt-6">
            <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 mb-3">
              <Lock className="w-3.5 h-3.5" />
              <span>미추홀구 인하공전 캠퍼스 네트워크 보안 규정을 준수합니다.</span>
            </div>

            <button
              type="button"
              onClick={handleStart}
              className="w-full h-13 rounded-2xl bg-[#4840E5] hover:bg-indigo-700 text-white text-base font-bold flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
            >
              <span>
                {verified ? '인증 완료 · 마켓 시작하기' : '학생 인증 완료하고 시작하기'}
              </span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
