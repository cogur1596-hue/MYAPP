import { useCallback, useEffect, useState } from 'react';
import {
  Home,
  MessageCircle,
  MessageSquareText,
  Plus,
  User,
} from 'lucide-react';
import CampusFeedView from './components/CampusFeedView';
import ChatSchedulerView from './components/ChatSchedulerView';
import CreateListingView, {
  type CreateListingSubmitPayload,
} from './components/CreateListingView';
import ListingDetailView from './components/ListingDetailView';
import MarketplaceView from './components/MarketplaceView';
import OnboardingView from './components/OnboardingView';
import ProfileTrustView from './components/ProfileTrustView';
import {
  FALLBACK_LISTINGS,
  supabase,
  type Listing,
} from './lib/supabase';

type ScreenView =
  | 'onboarding'
  | 'home'
  | 'campusFeed'
  | 'create'
  | 'detail'
  | 'chat'
  | 'profile';

export default function App() {
  const [screen, setScreen] = useState<ScreenView>('home');
  const [listings, setListings] = useState<Listing[]>(() => {
    try {
      const cached = localStorage.getItem('inhatc_fallback_listings');
      if (cached) {
        const parsed = JSON.parse(cached) as Listing[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return FALLBACK_LISTINGS;
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [dbNotice, setDbNotice] = useState<string | null>(null);
  const [isPermissionError, setIsPermissionError] = useState<boolean>(false);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [reservedZone, setReservedZone] = useState<string | undefined>(undefined);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [studentProfile, setStudentProfile] = useState({
    sellerName: '비룡이24',
    department: '컴퓨터정보공학과',
    emailPrefix: '20231204',
  });

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const saveFallbackCache = useCallback((items: Listing[]) => {
    try {
      localStorage.setItem('inhatc_fallback_listings', JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, []);

  const fetchListings = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('listings')
        .select(
          'id, title, price_krw, category, seller_name, campus_zone, urgency_badge, image_url, created_at'
        )
        .order('created_at', { ascending: false });

      if (error) {
        const isPermDenied =
          error.code === '42501' ||
          error.message.toLowerCase().includes('permission denied');
        setIsPermissionError(isPermDenied);
        setDbNotice(
          isPermDenied
            ? 'Supabase 테이블 권한 설정(GRANT) 전까지 캠퍼스 로컬 데이터로 정상 작동합니다.'
            : `Supabase 연결 대기 중(${error.message}) — 캠퍼스 기본 매물을 표시합니다.`
        );
        setListings((prev) => (prev.length > 0 ? prev : FALLBACK_LISTINGS));
      } else if (data && data.length > 0) {
        setIsPermissionError(false);
        setDbNotice(null);
        setListings(data as Listing[]);
      } else {
        setIsPermissionError(false);
        setDbNotice(null);
        setListings(FALLBACK_LISTINGS);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : '네트워크 오류';
      setIsPermissionError(false);
      setDbNotice(`네트워크 연결 확인 필요(${message}) — 기본 매물을 표시합니다.`);
      setListings((prev) => (prev.length > 0 ? prev : FALLBACK_LISTINGS));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchListings();

    const channel = supabase
      .channel('listings-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'listings' },
        () => {
          void fetchListings();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [fetchListings]);

  const handleToggleLike = (id: string) => {
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectListing = (listing: Listing) => {
    setSelectedListing(listing);
    setScreen('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReserveChat = (listing: Listing, zone: string) => {
    setSelectedListing(listing);
    setReservedZone(zone);
    setScreen('chat');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateListing = async (
    payload: CreateListingSubmitPayload
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const { data, error } = await supabase
        .from('listings')
        .insert([
          {
            title: payload.title,
            price_krw: payload.price_krw,
            category: payload.category,
            seller_name: payload.seller_name,
            campus_zone: payload.campus_zone,
            urgency_badge: payload.urgency_badge,
            image_url: payload.image_url,
          },
        ])
        .select(
          'id, title, price_krw, category, seller_name, campus_zone, urgency_badge, image_url, created_at'
        )
        .single();

      if (error) {
        const localFallback: Listing = {
          id: crypto.randomUUID(),
          ...payload,
          created_at: new Date().toISOString(),
        };
        setListings((prev) => {
          const next = [localFallback, ...prev];
          saveFallbackCache(next);
          return next;
        });
        setScreen('home');
        showToast('새 물품이 등록되었습니다. (로컬 저장 모드)');
        return { ok: true };
      }

      if (data) {
        const inserted = data as Listing;
        setListings((prev) => [
          inserted,
          ...prev.filter((item) => item.id !== inserted.id),
        ]);
      } else {
        await fetchListings();
      }

      setScreen('home');
      showToast('새 물품이 인하공전 마켓에 등록되었습니다.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error:
          err instanceof Error ? err.message : '등록 중 알 수 없는 오류가 발생했습니다.',
      };
    }
  };

  if (screen === 'onboarding') {
    return (
      <OnboardingView
        initialName={studentProfile.sellerName}
        onComplete={(info) => {
          setStudentProfile(info);
          setScreen('home');
          showToast(`${info.sellerName}님, 인하공전 학우 인증이 완료되었습니다.`);
        }}
      />
    );
  }

  const activeChatListing = selectedListing ?? listings[0] ?? FALLBACK_LISTINGS[0];

  return (
    <div className="min-h-screen bg-[#F6F7FB] pb-20 md:pb-10">
      {/* Top Bar Contract: Brand wordmark — Nav Links — 1 Primary Action */}
      <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setScreen('home')}
            className="text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            인하공전 마켓
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setScreen('home')}
              className={`whitespace-nowrap shrink-0 hover:text-slate-900 transition-colors cursor-pointer ${
                screen === 'home' || screen === 'detail'
                  ? 'text-[#4840E5] font-bold'
                  : ''
              }`}
            >
              홈 마켓
            </button>
            <button
              type="button"
              onClick={() => setScreen('campusFeed')}
              className={`whitespace-nowrap shrink-0 hover:text-slate-900 transition-colors cursor-pointer ${
                screen === 'campusFeed' ? 'text-[#4840E5] font-bold' : ''
              }`}
            >
              캠퍼스피드
            </button>
            <button
              type="button"
              onClick={() => setScreen('chat')}
              className={`whitespace-nowrap shrink-0 hover:text-slate-900 transition-colors cursor-pointer ${
                screen === 'chat' ? 'text-[#4840E5] font-bold' : ''
              }`}
            >
              채팅 예약
            </button>
            <button
              type="button"
              onClick={() => setScreen('profile')}
              className={`whitespace-nowrap shrink-0 hover:text-slate-900 transition-colors cursor-pointer ${
                screen === 'profile' ? 'text-[#4840E5] font-bold' : ''
              }`}
            >
              마이 프로필
            </button>
            <button
              type="button"
              onClick={() => setScreen('onboarding')}
              className="whitespace-nowrap shrink-0 hover:text-slate-900 transition-colors cursor-pointer"
            >
              학우인증
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setScreen('create')}
              className="h-9 px-4 rounded-xl bg-[#FF5733] hover:bg-[#e54927] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>물품 등록</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
        {screen === 'home' && (
          <MarketplaceView
            listings={listings}
            isLoading={isLoading}
            dbNotice={dbNotice}
            isPermissionError={isPermissionError}
            likedIds={likedIds}
            onToggleLike={handleToggleLike}
            onSelectListing={handleSelectListing}
            onOpenCreate={() => setScreen('create')}
            onRefresh={() => void fetchListings()}
            onOpenCampusFeed={() => setScreen('campusFeed')}
          />
        )}

        {screen === 'campusFeed' && (
          <CampusFeedView
            listings={listings}
            onSelectListing={handleSelectListing}
            onGoHome={() => setScreen('home')}
          />
        )}

        {screen === 'detail' && selectedListing && (
          <ListingDetailView
            listing={selectedListing}
            isLiked={likedIds.includes(selectedListing.id)}
            onToggleLike={handleToggleLike}
            onBack={() => setScreen('home')}
            onReserveChat={handleReserveChat}
          />
        )}

        {screen === 'create' && (
          <CreateListingView
            defaultSellerName={studentProfile.sellerName}
            onCancel={() => setScreen('home')}
            onSubmitListing={handleCreateListing}
          />
        )}

        {screen === 'chat' && (
          <ChatSchedulerView
            listing={activeChatListing}
            preferredZone={reservedZone}
            currentUserName={studentProfile.sellerName}
            onOpenListing={handleSelectListing}
          />
        )}

        {screen === 'profile' && (
          <ProfileTrustView
            studentName={studentProfile.sellerName}
            department={studentProfile.department}
            emailPrefix={studentProfile.emailPrefix}
            listings={listings}
            likedIds={likedIds}
            onSelectListing={handleSelectListing}
            onReverify={() => setScreen('onboarding')}
          />
        )}
      </main>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-lg whitespace-nowrap">
          {toastMessage}
        </div>
      )}

      {/* Mobile Fixed Bottom 5-Tab Navigation Bar */}
      <nav
        aria-label="하단 내비게이션"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-5 items-center px-1"
      >
        <button
          type="button"
          onClick={() => setScreen('home')}
          className={`flex flex-col items-center justify-center h-full text-[11px] font-medium cursor-pointer ${
            screen === 'home' || screen === 'detail'
              ? 'text-[#4840E5] font-bold'
              : 'text-slate-500'
          }`}
        >
          <Home className="w-5 h-5 mb-0.5" />
          <span>홈</span>
        </button>

        <button
          type="button"
          onClick={() => setScreen('campusFeed')}
          className={`flex flex-col items-center justify-center h-full text-[11px] font-medium cursor-pointer ${
            screen === 'campusFeed' ? 'text-[#4840E5] font-bold' : 'text-slate-500'
          }`}
        >
          <MessageSquareText className="w-5 h-5 mb-0.5" />
          <span>캠퍼스피드</span>
        </button>

        <button
          type="button"
          onClick={() => setScreen('create')}
          className="flex flex-col items-center justify-center h-full cursor-pointer"
        >
          <span className="w-10 h-10 -mt-3 rounded-full bg-[#FF5733] text-white flex items-center justify-center shadow-md">
            <Plus className="w-5 h-5" />
          </span>
          <span className="text-[10px] font-bold text-[#FF5733] mt-0.5">등록</span>
        </button>

        <button
          type="button"
          onClick={() => setScreen('chat')}
          className={`flex flex-col items-center justify-center h-full text-[11px] font-medium cursor-pointer ${
            screen === 'chat' ? 'text-[#4840E5] font-bold' : 'text-slate-500'
          }`}
        >
          <MessageCircle className="w-5 h-5 mb-0.5" />
          <span>채팅</span>
        </button>

        <button
          type="button"
          onClick={() => setScreen('profile')}
          className={`flex flex-col items-center justify-center h-full text-[11px] font-medium cursor-pointer ${
            screen === 'profile' ? 'text-[#4840E5] font-bold' : 'text-slate-500'
          }`}
        >
          <User className="w-5 h-5 mb-0.5" />
          <span>마이</span>
        </button>
      </nav>
    </div>
  );
}
