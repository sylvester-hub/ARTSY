import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getPortraitObjectPosition } from '../data/artists';
import { ARTWORKS } from '../data/artworks';
import { soundEngine } from '../utils/soundEngine';
import { LikeButton } from './LikeButton';

interface ArtworkDetailViewProps {
  artworkId: string;
  onSelectArtwork: (id: string) => void;
  onSelectArtist: (artistId: string) => void;
  isLiked?: boolean;
  onToggleLike?: (artworkId: string) => void;
}

export function ArtworkDetailView({
  artworkId,
  onSelectArtwork,
  onSelectArtist,
  isLiked = false,
  onToggleLike = () => {}
}: ArtworkDetailViewProps) {
  const idx = Math.max(
    0,
    ARTWORKS.findIndex((a) => a.id === artworkId)
  );
  const art = ARTWORKS[idx];
  const [activeCrop, setActiveCrop] = useState<number | null>(null);

  const handlePrev = () => {
    soundEngine.playTap();
    setActiveCrop(null);
    const prevIdx = (idx - 1 + ARTWORKS.length) % ARTWORKS.length;
    onSelectArtwork(ARTWORKS[prevIdx].id);
  };

  const handleNext = () => {
    soundEngine.playTap();
    setActiveCrop(null);
    const nextIdx = (idx + 1) % ARTWORKS.length;
    onSelectArtwork(ARTWORKS[nextIdx].id);
  };

  const selectedCropData = activeCrop !== null ? art.crops[activeCrop] : null;

  return (
    <div className="max-w-[820px] mx-auto px-4 pt-4 pb-8">
      <article
        style={{
          backgroundColor: 'var(--art-frame-bg, rgba(223, 217, 181, 0.78))',
          borderColor: 'var(--art-frame-border, #C3B693)'
        }}
        className="border rounded-[26px] overflow-hidden shadow-sm backdrop-blur-[2px] transition-colors duration-1000"
      >
        {/* Top Hero Image & Navigation Arrows (matching page_explain_art_bbaf7106.jpg) */}
        <div className="p-5 sm:p-8 pb-6 bg-[#EFE3C2]/40">
          <div className="flex items-center justify-between gap-2 sm:gap-5">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="اثر قبلی"
              className="p-2 rounded-full text-[#4D4438] hover:bg-[#DFD9B5] transition-colors shrink-0"
            >
              <ChevronRight className="w-8 h-8" strokeWidth={2.6} />
            </button>

            <div className="flex-1 flex items-center justify-center min-w-0">
              <div className="relative inline-flex items-center justify-center max-w-full rounded-[14px] overflow-hidden border border-[#C7BA97] shadow-md bg-[#E8DCC0]">
                <LikeButton
                  artworkId={art.id}
                  artworkTitle={art.title}
                  isLiked={isLiked}
                  onToggleLike={onToggleLike}
                  variant="floating"
                  className="absolute top-3 right-3 z-20"
                />
                <img
                  src={art.image}
                  alt={art.title}
                  style={
                    selectedCropData
                      ? {
                          transform: `scale(${selectedCropData.scale})`,
                          transformOrigin: `${selectedCropData.posX}% ${selectedCropData.posY}%`
                        }
                      : undefined
                  }
                  className="block max-w-full max-h-[340px] sm:max-h-[430px] w-auto h-auto transition-transform duration-500 ease-out"
                />
                {selectedCropData && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playTap();
                      setActiveCrop(null);
                    }}
                    className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-[#3E352B]/85 text-[#F5E9C7] text-xs font-bold hover:bg-[#3E352B]"
                  >
                    نمایش کامل تابلو ✕
                  </button>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label="اثر بعدی"
              className="p-2 rounded-full text-[#4D4438] hover:bg-[#DFD9B5] transition-colors shrink-0"
            >
              <ChevronLeft className="w-8 h-8" strokeWidth={2.6} />
            </button>
          </div>

          {/* Title, Artist · Year, and 3 Metadata Pills matching mockup */}
          <div className="text-center mt-5">
            <h1 className="text-3xl font-black text-[#3E352B]">{art.title}</h1>
            <p className="text-base font-bold text-[#5E5242] mt-1">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  onSelectArtist(art.artistId);
                }}
                className="underline decoration-[#9D9676] underline-offset-4 hover:text-[#1E2C5E] transition-colors"
              >
                {art.artist}
              </button>
              <span className="mx-2">·</span>
              {art.year}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4">
              <LikeButton
                artworkId={art.id}
                artworkTitle={art.title}
                isLiked={isLiked}
                onToggleLike={onToggleLike}
                variant="pill"
              />
              <span className="px-5 py-1.5 rounded-full bg-[#D9CEB2] border border-[#B5A888] text-xs font-bold text-[#3E352B]">
                {art.movement}
              </span>
              <span className="px-5 py-1.5 rounded-full bg-[#D9CEB2] border border-[#B5A888] text-xs font-bold text-[#3E352B]">
                {art.medium}
              </span>
              <span className="px-5 py-1.5 rounded-full bg-[#D9CEB2] border border-[#B5A888] text-xs font-bold text-[#3E352B]" dir="ltr">
                {art.museum}
              </span>
            </div>
          </div>
        </div>

        {/* Hairline Divider */}
        <div className="border-t border-[#C4B793]" />

        {/* Curated Persian Historical Narrative */}
        <div className="p-6 sm:px-10 sm:py-7 bg-[#F5E9C7]/85 space-y-3 text-sm sm:text-[15px] leading-[1.9] text-[#3E352B] text-justify">
          {art.paragraphs.map((para, pIdx) => (
            <p key={pIdx}>{para}</p>
          ))}
        </div>

        {/* Hairline Divider */}
        <div className="border-t border-[#C4B793]" />

        {/* A Closer Look (نگاهی دقیق‌تر) - 3 genuine zoomed regions */}
        <div className="p-6 sm:px-10 sm:py-7 bg-[#EFE3C2]/70">
          <h2 className="text-xl font-black text-[#3E352B] mb-4">نگاهی دقیق‌تر</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {art.crops.map((crop, cIdx) => {
              const isSelected = activeCrop === cIdx;
              return (
                <button
                  key={crop.title}
                  type="button"
                  onClick={() => {
                    soundEngine.playTap();
                    setActiveCrop(isSelected ? null : cIdx);
                  }}
                  className={`group rounded-[12px] overflow-hidden border-2 text-right transition-all ${
                    isSelected
                      ? 'border-[#444D36] ring-2 ring-[#444D36]/30'
                      : 'border-[#D9CEB2] hover:border-[#9D9676]'
                  }`}
                >
                  <div className="w-full h-[155px] overflow-hidden bg-[#D5C9A8]">
                    <img
                      src={art.image}
                      alt={crop.title}
                      style={{
                        objectPosition: `${crop.posX}% ${crop.posY}%`,
                        transform: `scale(${crop.scale})`,
                        transformOrigin: `${crop.posX}% ${crop.posY}%`
                      }}
                      className="w-full h-full object-cover group-hover:brightness-105 transition-all"
                    />
                  </div>
                  <div className="px-3 py-2 bg-[#E5DAB9] text-xs font-bold text-[#3E352B]">
                    {crop.title}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Artist Bio Strip matching mockup (links to dedicated Artist Profile) */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            onSelectArtist(art.artistId);
          }}
          aria-label={`مشاهده پروفایل ${art.artist}`}
          className="w-full text-right bg-[#CFC4A3] hover:bg-[#C6BA96] border-t border-[#B9AD8A] px-6 sm:px-10 py-4 flex items-center gap-4 transition-colors group"
        >
          <img
            src={art.artistAvatar}
            alt={art.artist}
            style={{ objectPosition: getPortraitObjectPosition(art.artistId) }}
            className="w-16 h-16 rounded-full object-cover border-2 border-[#EFE6CA] shrink-0 shadow-xs"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-black text-[#3E352B] group-hover:text-[#1E2C5E] transition-colors">
                {art.artist}
              </h3>
              <span className="text-xs font-extrabold text-[#444D36] shrink-0">
                پروفایل و آثار ←
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#4E4436] leading-relaxed">{art.artistBio}</p>
          </div>
        </button>
      </article>
    </div>
  );
}
