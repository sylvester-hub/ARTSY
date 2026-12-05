import { useState } from 'react';
import { ARTISTS, getPortraitObjectPosition } from '../data/artists';
import { SURREALISM_MOVEMENT } from '../data/movements';
import { toPersianDigits } from '../utils/gameLogic';
import { soundEngine } from '../utils/soundEngine';

interface ArtistsGalleryViewProps {
  onSelectArtist: (artistId: string) => void;
}

const MOVEMENT_FILTERS = [
  { id: 'all', label: 'همه هنرمندان' },
  { id: 'renaissance', label: 'رنسانس و پیشارنسانس' },
  { id: 'baroque', label: 'باروک' },
  { id: 'romantic_real', label: 'رمانتیسیسم و رئالیسم' },
  { id: 'modern', label: 'امپرسیونیسم و مدرن' },
  { id: 'surrealism', label: 'سوررئالیسم' }
] as const;

type MovementFilterId = (typeof MOVEMENT_FILTERS)[number]['id'];

function matchesMovementFilter(movement: string, filter: MovementFilterId): boolean {
  if (filter === 'all') return true;
  if (filter === 'renaissance') {
    return movement.includes('رنسانس');
  }
  if (filter === 'baroque') {
    return movement.includes('باروک') || movement.includes('نئوکلاسیسیسم');
  }
  if (filter === 'romantic_real') {
    return movement.includes('رمانتیسیسم') || movement.includes('رئالیسم');
  }
  if (filter === 'surrealism') {
    return movement.includes('سوررئالیسم');
  }
  return (
    movement.includes('امپرسیونیسم') ||
    movement.includes('اکسپرسیونیسم') ||
    movement.includes('سوررئالیسم') ||
    movement.includes('آرت نوو') ||
    movement.includes('اوکی‌یوئه')
  );
}

export function ArtistsGalleryView({ onSelectArtist }: ArtistsGalleryViewProps) {
  const [filter, setFilter] = useState<MovementFilterId>('all');

  const filteredArtists = ARTISTS.filter((a) => matchesMovementFilter(a.movement, filter));

  return (
    <div className="max-w-[960px] mx-auto px-4 pt-4 pb-10">
      <div className="mb-6 text-center">
        <h1 className="text-3xl font-black text-[#3E352B]">هنرمندان</h1>
        <p className="text-sm text-[#6C5F4E] mt-1">
          آشنایی با زندگی‌نامه، سبک هنری و شاهکارهای {toPersianDigits(ARTISTS.length)} هنرمند ماندگار تاریخ هنر
        </p>

        <div
          className="flex flex-wrap items-center justify-center gap-2 mt-4"
          role="tablist"
          aria-label="فیلتر سبک هنری هنرمندان"
        >
          {MOVEMENT_FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={filter === item.id}
              onClick={() => {
                soundEngine.playTap();
                setFilter(item.id);
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                filter === item.id
                  ? 'bg-[var(--ui-btn-bg)] text-[var(--ui-btn-text)] border-[var(--ui-btn-bg)]'
                  : 'bg-[var(--ui-card-bg)] text-[var(--ui-text-color)] border-[var(--ui-card-border)] hover:opacity-90'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {filter === 'surrealism' && (
        <section
          aria-label="معرفی سبک سوررئالیسم"
          style={{ backgroundColor: 'var(--ui-card-bg)', borderColor: 'var(--ui-card-border)' }}
          className="mb-5 border rounded-[22px] p-5 text-right space-y-2.5 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 style={{ color: 'var(--ui-text-color)' }} className="text-lg font-black">{SURREALISM_MOVEMENT.title}</h2>
            <span
              style={{ backgroundColor: 'var(--art-frame-bg)', borderColor: 'var(--art-frame-border)', color: 'var(--ui-accent)' }}
              className="text-xs font-bold px-3 py-1 rounded-full border"
            >
              {SURREALISM_MOVEMENT.era}
            </span>
          </div>
          <p style={{ color: 'var(--ui-subtext)' }} className="text-xs sm:text-sm leading-relaxed">
            {SURREALISM_MOVEMENT.summary}
          </p>
        </section>
      )}

      <div
        style={{ backgroundColor: 'var(--art-frame-bg)', borderColor: 'var(--art-frame-border)' }}
        className="border rounded-[24px] p-5 sm:p-6 transition-colors duration-1000 backdrop-blur-[2px]"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredArtists.map((artist) => (
            <button
              key={artist.id}
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onSelectArtist(artist.id);
              }}
              style={{ backgroundColor: 'var(--ui-card-bg)', borderColor: 'var(--ui-card-border)' }}
              className="group border rounded-[18px] overflow-hidden text-right flex flex-col hover:-translate-y-1 hover:shadow-md transition-all"
            >
              <div style={{ borderColor: 'var(--ui-card-border)' }} className="p-4 flex items-center gap-3.5 border-b">
                <img
                  src={artist.portrait}
                  alt={artist.name}
                  style={{ objectPosition: getPortraitObjectPosition(artist.id), borderColor: 'var(--ui-card-border)' }}
                  className="w-18 h-18 rounded-full object-cover border-2 shrink-0 shadow-xs group-hover:scale-105 transition-transform"
                />
                <div className="min-w-0 flex-1">
                  <h2 style={{ color: 'var(--ui-text-color)' }} className="text-base font-black truncate">
                    {artist.name}
                  </h2>
                  <p style={{ color: 'var(--ui-subtext)' }} className="text-[11px] font-semibold truncate" dir="ltr">
                    {artist.englishName}
                  </p>
                  <p style={{ color: 'var(--ui-subtext)' }} className="text-xs font-bold mt-0.5 tabular-nums">
                    {artist.lifespan}
                  </p>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <p style={{ color: 'var(--ui-subtext)' }} className="text-xs leading-relaxed line-clamp-2">
                  {artist.summary}
                </p>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <span
                    style={{ backgroundColor: 'var(--art-frame-bg)', borderColor: 'var(--art-frame-border)', color: 'var(--ui-text-color)' }}
                    className="px-2.5 py-1 rounded-full border text-[11px] font-bold truncate"
                  >
                    {artist.movement}
                  </span>
                  <span style={{ color: 'var(--ui-accent)' }} className="text-[11px] font-extrabold shrink-0">
                    {toPersianDigits(artist.works.length)} اثر برجسته ←
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
