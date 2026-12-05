import { useEffect, useRef, useState } from 'react';
import { Home, Menu, Search, User, Volume2, VolumeX, X } from 'lucide-react';
import { ARTISTS, type Artist } from '../data/artists';
import { ARTWORKS, getArtworkCardPosition, type Artwork } from '../data/artworks';
import { sanitizeInput, type PublicUser } from '../utils/auth';
import { searchArtists, searchArtworks } from '../utils/gameLogic';
import { soundEngine } from '../utils/soundEngine';

export type AppView =
  | 'home'
  | 'detail'
  | 'history'
  | 'artists'
  | 'artist'
  | 'quiz'
  | 'jigsaw'
  | 'guess'
  | 'coloring'
  | 'admin';

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onSelectArtwork: (artworkId: string) => void;
  onSelectArtist: (artistId: string) => void;
  onOpenAbout: () => void;
  onOpenContact: () => void;
  currentUser?: PublicUser | null;
  onOpenAuth?: (tab?: 'signin' | 'signup' | 'profile' | 'favorites') => void;
}

export function Header({
  currentView,
  onNavigate,
  onSelectArtwork,
  onSelectArtist,
  onOpenAbout,
  onOpenContact,
  currentUser,
  onOpenAuth
}: HeaderProps) {
  const [query, setQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const searchRef = useRef<HTMLDivElement | null>(null);

  const cleanQuery = sanitizeInput(query);
  const results: Artwork[] = searchArtworks(cleanQuery, ARTWORKS);
  const artistResults: Artist[] = searchArtists(cleanQuery, ARTISTS);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
    if (!next) soundEngine.playTap();
  };

  return (
    <header className="w-full max-w-[1040px] mx-auto px-4 pt-3 pb-2 relative z-30">
      <div className="flex items-center justify-between gap-4">
        {/* Right in RTL: Home / Profile + Hamburger Menu (matching Illustrator top-right cluster) */}
        <div className="flex items-center gap-2 shrink-0">
          {currentView !== 'home' ? (
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onNavigate('home');
              }}
              aria-label="بازگشت به صفحه اصلی"
              style={{ color: 'var(--ui-accent)' }}
              className="p-2 rounded-full hover:bg-[var(--ui-card-bg)] transition-colors"
            >
              <Home className="w-6 h-6" strokeWidth={2} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                if (onOpenAuth) {
                  onOpenAuth(currentUser ? 'favorites' : 'signin');
                } else {
                  onOpenAbout();
                }
              }}
              aria-label={
                currentUser
                  ? `حساب کاربری و علاقه‌مندی‌های ${currentUser.displayName}`
                  : 'ورود به حساب کاربری یا عضویت'
              }
              style={{ color: 'var(--ui-accent)' }}
              className="p-1 sm:p-2 rounded-full hover:bg-[var(--ui-card-bg)] transition-colors flex items-center justify-center shrink-0"
            >
              {currentUser?.avatar ? (
                <div
                  style={{ borderColor: 'var(--ui-card-border, #C3B693)' }}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden border-2 bg-black/5 shrink-0 shadow-xs"
                >
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.displayName}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <User className="w-6 h-6" strokeWidth={2.2} />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              setMenuOpen((v) => !v);
            }}
            aria-label="منوی اصلی"
            aria-expanded={menuOpen}
            style={{ color: 'var(--ui-accent)' }}
            className="p-2 rounded-full hover:bg-[var(--ui-card-bg)] transition-colors"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" strokeWidth={2.2} />}
          </button>
        </div>

        {/* Center: Iconic AR[head]SY Wordmark matching website_62987e65 & page_explain_art */}
        {(currentView === 'home' ||
          currentView === 'detail' ||
          currentView === 'history' ||
          currentView === 'artists' ||
          currentView === 'artist') && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onNavigate('home');
            }}
            aria-label="صفحه اصلی آرت‌زی"
            className="flex flex-col items-center group focus:outline-none"
          >
            <div className="w-[140px] sm:w-[172px] h-[56px] sm:h-[69px] overflow-hidden">
              <img
                src="/assets/aistudio/logo2_a40b83cb.png"
                alt="آرت‌زی ARTSY"
                className="w-full h-auto block"
              />
            </div>
          </button>
        )}

        {/* Left in RTL: Mute audio toggle */}
        <div className="flex items-center gap-2 shrink-0 min-w-[76px] justify-end">
          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={muted ? 'فعال‌سازی صدا' : 'قطع صدا'}
            style={{ color: 'var(--ui-accent)' }}
            className="p-2 rounded-full hover:bg-[var(--ui-card-bg)] transition-colors"
          >
            {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Centered Search Bar on Home (matching website_62987e65) */}
      {currentView === 'home' && (
        <div ref={searchRef} className="max-w-[380px] mx-auto mt-1.5 relative">
          <div className="relative flex items-center">
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setDropdownOpen(true);
              }}
              onFocus={() => {
                if (query.trim()) setDropdownOpen(true);
              }}
              placeholder="یه شاهکار پیدا کن..."
              aria-label="جستجوی شاهکار هنری"
              style={{ backgroundColor: 'var(--ui-search-bg)', borderColor: 'var(--ui-search-border)' }}
              className="w-full h-10 border rounded-full pr-12 pl-4 text-sm text-[var(--ui-text-color)] placeholder:text-[#7A6D59] focus:outline-none focus:bg-[#FFF9E8] transition-colors shadow-xs"
            />
            <span
              aria-hidden="true"
              style={{ backgroundColor: 'var(--ui-search-icon)', color: 'var(--ui-btn-text)' }}
              className="absolute right-0.5 w-9 h-9 rounded-full flex items-center justify-center pointer-events-none"
            >
              <Search className="w-4 h-4" strokeWidth={2.4} />
            </span>
          </div>

          {dropdownOpen && query.trim().length > 0 && (
            <div
              role="listbox"
              aria-label="نتایج جستجو"
              style={{ backgroundColor: 'var(--art-frame-bg, #FAF2DC)', borderColor: 'var(--art-frame-border, #9D9676)' }}
              className="absolute left-0 right-0 top-full mt-1.5 border rounded-2xl shadow-lg max-h-80 overflow-y-auto z-50 backdrop-blur-md"
            >
              {results.length === 0 && artistResults.length === 0 ? (
                <div style={{ color: 'var(--ui-subtext)' }} className="p-4 text-center text-sm">
                  اثر یا هنرمندی با عنوان «{query}» یافت نشد.
                </div>
              ) : (
                <>
                  {artistResults.map((artist) => (
                    <button
                      key={`artist-${artist.id}`}
                      type="button"
                      role="option"
                      onClick={() => {
                        soundEngine.playTap();
                        setDropdownOpen(false);
                        setQuery('');
                        onSelectArtist(artist.id);
                      }}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 text-right hover:bg-[var(--ui-card-bg)] border-b border-[var(--ui-card-border)] last:border-b-0 transition-colors"
                    >
                      <img
                        src={artist.portrait}
                        alt={artist.name}
                        className="w-11 h-11 rounded-full object-cover object-top shrink-0 border border-[var(--ui-card-border)]"
                      />
                      <div className="min-w-0 flex-1">
                        <div style={{ color: 'var(--ui-text-color)' }} className="font-bold text-sm truncate">{artist.name}</div>
                        <div style={{ color: 'var(--ui-subtext)' }} className="text-xs truncate">
                          پروفایل هنرمند · {artist.movement} · {artist.lifespan}
                        </div>
                      </div>
                    </button>
                  ))}
                  {results.map((art) => (
                    <button
                      key={art.id}
                      type="button"
                      role="option"
                      onClick={() => {
                        soundEngine.playTap();
                        setDropdownOpen(false);
                        setQuery('');
                        onSelectArtwork(art.id);
                      }}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 text-right hover:bg-[var(--ui-card-bg)] border-b border-[var(--ui-card-border)] last:border-b-0 transition-colors"
                    >
                      <img
                        src={art.image}
                        alt={art.title}
                        style={{ objectPosition: getArtworkCardPosition(art.id) }}
                        className="w-11 h-11 rounded-lg object-cover shrink-0 border border-[var(--ui-card-border)]"
                      />
                      <div className="min-w-0 flex-1">
                        <div style={{ color: 'var(--ui-text-color)' }} className="font-bold text-sm truncate">{art.title}</div>
                        <div style={{ color: 'var(--ui-subtext)' }} className="text-xs truncate">
                          {art.artist} · {art.year} · {art.movement}
                        </div>
                      </div>
                    </button>
                  ))}
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Navigation Drawer Menu */}
      {menuOpen && (
        <nav
          aria-label="منوی ناوبری"
          style={{ backgroundColor: 'var(--art-frame-bg, #FBF4E2)', borderColor: 'var(--art-frame-border, #9D9676)' }}
          className="absolute right-4 top-14 w-64 border rounded-2xl shadow-xl p-2 z-50 backdrop-blur-md"
        >
          {[
            { label: 'صفحه اصلی', action: () => onNavigate('home') },
            ...(onOpenAuth
              ? [
                  {
                    label: currentUser
                      ? `حساب کاربری و علاقه‌مندی‌ها (${currentUser.displayName})`
                      : 'ورود / ایجاد حساب کاربری',
                    action: () => onOpenAuth(currentUser ? 'favorites' : 'signin')
                  }
                ]
              : []),
            { label: 'تاریخ هنر (گالری آثار)', action: () => onNavigate('history') },
            { label: 'هنرمندان (زندگی‌نامه و آثار)', action: () => onNavigate('artists') },
            { label: 'آزمون‌های هنری', action: () => onNavigate('quiz') },
            { label: 'بازی جورچین', action: () => onNavigate('jigsaw') },
            { label: 'بازی حدس بزن!', action: () => onNavigate('guess') },
            { label: 'دست به قلم شو! (رنگ‌آمیزی)', action: () => onNavigate('coloring') },
            { label: 'درباره ما', action: onOpenAbout },
            { label: 'راه‌های ارتباطی', action: onOpenContact }
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setMenuOpen(false);
                item.action();
              }}
              style={{ color: 'var(--ui-text-color)' }}
              className="w-full text-right px-3.5 py-2.5 rounded-xl text-sm font-semibold hover:bg-[var(--ui-card-bg)] transition-colors"
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}
