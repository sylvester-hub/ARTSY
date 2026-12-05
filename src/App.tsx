import { useEffect, useState, type CSSProperties } from 'react';
import { ArtistDetailView } from './components/ArtistDetailView';
import { ArtistsGalleryView } from './components/ArtistsGalleryView';
import { ArtworkDetailView } from './components/ArtworkDetailView';
import { AuthModal } from './components/AuthModal';
import { CelebrationOverlay } from './components/CelebrationOverlay';
import { ColoringGame } from './components/ColoringGame';
import { Footer } from './components/Footer';
import { GuessGame } from './components/GuessGame';
import { Header, type AppView } from './components/Header';
import { HistoryGalleryView } from './components/HistoryGalleryView';
import { HomeView } from './components/HomeView';
import { JigsawGame } from './components/JigsawGame';
import { AboutModal, ContactModal } from './components/Modals';
import { QuizView } from './components/QuizView';
import {
  BACKGROUND_ROTATION_INTERVAL_MS,
  IMPRESSIONIST_BACKGROUNDS,
  getNextBackgroundIndex
} from './data/backgrounds';
import {
  getCurrentUser,
  getGuestLikes,
  isArtworkLiked,
  toggleFavoriteArtwork,
  type PublicUser
} from './utils/auth';
import { unlockNextQuizLevel } from './utils/gameLogic';
import { soundEngine } from './utils/soundEngine';

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [selectedArtworkId, setSelectedArtworkId] = useState<string>('starry_night');
  const [selectedArtistId, setSelectedArtistId] = useState<string>('van_gogh');
  const [activeQuizLevel, setActiveQuizLevel] = useState<number>(1);
  const [maxUnlockedQuizLevel, setMaxUnlockedQuizLevel] = useState<number>(1);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [celebrationKey, setCelebrationKey] = useState(0);
  const [bgIndex, setBgIndex] = useState(0);

  // Authentication & Favorites state
  const [currentUser, setCurrentUser] = useState<PublicUser | null>(() => getCurrentUser());
  const [guestLikes, setGuestLikes] = useState<string[]>(() => getGuestLikes());
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'signin' | 'signup' | 'profile' | 'favorites'>('signin');

  useEffect(() => {
    const timer = window.setInterval(() => {
      setBgIndex((prev) => getNextBackgroundIndex(prev, IMPRESSIONIST_BACKGROUNDS.length));
    }, BACKGROUND_ROTATION_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, []);

  const activeBg = IMPRESSIONIST_BACKGROUNDS[bgIndex] ?? IMPRESSIONIST_BACKGROUNDS[0];
  const frameThemeStyle = {
    '--art-frame-bg': activeBg.frameBg,
    '--art-frame-border': activeBg.frameBorder,
    '--ui-btn-bg': activeBg.buttonBg,
    '--ui-btn-text': activeBg.buttonText,
    '--ui-search-bg': activeBg.searchBg,
    '--ui-search-border': activeBg.searchBorder,
    '--ui-search-icon': activeBg.searchIcon,
    '--ui-text-color': activeBg.textColor,
    '--ui-accent': activeBg.accentColor,
    '--ui-card-bg': activeBg.cardBg,
    '--ui-card-border': activeBg.cardBorder,
    '--ui-subtext': activeBg.subtext
  } as CSSProperties;

  const navigateTo = (nextView: AppView) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectArtwork = (id: string) => {
    setSelectedArtworkId(id);
    navigateTo('detail');
  };

  const handleSelectArtist = (artistId: string) => {
    setSelectedArtistId(artistId);
    navigateTo('artist');
  };

  const handleStartQuiz = (level: number) => {
    setActiveQuizLevel(level);
    navigateTo('quiz');
  };

  const handleQuizComplete = (completedLevel: number, passed: boolean) => {
    if (passed) {
      soundEngine.playCelebration();
      setCelebrationKey((k) => k + 1);
      setMaxUnlockedQuizLevel((prev) => unlockNextQuizLevel(prev, completedLevel, true));
    } else {
      soundEngine.playWrong();
    }
  };

  return (
    <div
      style={frameThemeStyle}
      data-bg-id={activeBg.id}
      data-bg-tone={activeBg.tone}
      className="relative min-h-screen flex flex-col text-[#3E352B]"
    >
      {/* Fixed Impressionist painting background with smooth 5-minute crossfade */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#F5E9C7]"
      >
        {IMPRESSIONIST_BACKGROUNDS.map((bg, i) => (
          <img
            key={bg.id}
            src={bg.image}
            alt=""
            className={`absolute inset-0 w-full h-full object-cover scale-[1.05] transition-opacity duration-1000 ease-in-out ${
              i === bgIndex ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
        <div
          style={{ backgroundColor: activeBg.veilBg }}
          className="absolute inset-0 transition-colors duration-1000 ease-in-out"
        />
      </div>

      <CelebrationOverlay triggerKey={celebrationKey} />

      <div className="relative z-10 flex flex-col flex-1">
        <Header
          currentView={view}
          onNavigate={navigateTo}
          onSelectArtwork={handleSelectArtwork}
          onSelectArtist={handleSelectArtist}
          onOpenAbout={() => setAboutOpen(true)}
          onOpenContact={() => setContactOpen(true)}
        />

        <main className="flex-1">
          {view === 'home' && (
            <HomeView
              maxUnlockedQuizLevel={maxUnlockedQuizLevel}
              onSelectArtwork={handleSelectArtwork}
              onSelectArtist={handleSelectArtist}
              onStartQuiz={handleStartQuiz}
              onNavigate={navigateTo}
            />
          )}

          {view === 'detail' && (
            <ArtworkDetailView
              artworkId={selectedArtworkId}
              onSelectArtwork={handleSelectArtwork}
              onSelectArtist={handleSelectArtist}
            />
          )}

          {view === 'history' && (
            <HistoryGalleryView onSelectArtwork={handleSelectArtwork} />
          )}

          {view === 'artists' && (
            <ArtistsGalleryView onSelectArtist={handleSelectArtist} />
          )}

          {view === 'artist' && (
            <ArtistDetailView
              artistId={selectedArtistId}
              onSelectArtist={handleSelectArtist}
              onSelectArtwork={handleSelectArtwork}
              onBackToArtists={() => navigateTo('artists')}
            />
          )}

          {view === 'quiz' && (
            <QuizView
              level={activeQuizLevel}
              onComplete={handleQuizComplete}
              onBackHome={() => navigateTo('home')}
            />
          )}

          {view === 'jigsaw' && (
            <JigsawGame onCelebrate={() => setCelebrationKey((k) => k + 1)} />
          )}

          {view === 'guess' && (
            <GuessGame onCelebrate={() => setCelebrationKey((k) => k + 1)} />
          )}

          {view === 'coloring' && <ColoringGame />}
        </main>

        <Footer
          onNavigate={navigateTo}
          onOpenAbout={() => setAboutOpen(true)}
          onOpenContact={() => setContactOpen(true)}
        />
      </div>

      <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
