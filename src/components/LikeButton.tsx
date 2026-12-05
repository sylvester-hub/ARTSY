import { Heart } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface LikeButtonProps {
  artworkId: string;
  isLiked: boolean;
  onToggleLike: (artworkId: string) => void;
  artworkTitle?: string;
  variant?: 'floating' | 'pill' | 'compact';
  className?: string;
}

export function LikeButton({
  artworkId,
  isLiked,
  onToggleLike,
  artworkTitle,
  variant = 'floating',
  className = ''
}: LikeButtonProps) {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    soundEngine.playTap();
    onToggleLike(artworkId);
  };

  const label = isLiked
    ? `حذف ${artworkTitle ? `«${artworkTitle}»` : 'اثر'} از علاقه‌مندی‌ها`
    : `افزودن ${artworkTitle ? `«${artworkTitle}»` : 'اثر'} به علاقه‌مندی‌ها`;

  if (variant === 'pill') {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={label}
        aria-pressed={isLiked}
        style={{
          borderColor: isLiked ? '#E11D48' : 'var(--ui-card-border, #C3B693)',
          backgroundColor: isLiked ? 'rgba(225, 29, 72, 0.12)' : 'var(--ui-card-bg, #DFD9B5)',
          color: isLiked ? '#BE123C' : 'var(--ui-text-color, #3E352B)'
        }}
        className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold border transition-all duration-200 hover:scale-[1.03] active:scale-95 shadow-xs ${className}`}
      >
        <Heart
          className={`w-4 h-4 transition-transform ${
            isLiked ? 'fill-rose-600 text-rose-600 scale-110' : 'text-current'
          }`}
          strokeWidth={2.4}
        />
        <span>{isLiked ? 'پسندیده شد' : 'علاقه‌مندی'}</span>
      </button>
    );
  }

  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={label}
        aria-pressed={isLiked}
        style={{
          backgroundColor: isLiked ? '#BE123C' : 'var(--ui-card-bg, rgba(223, 217, 181, 0.9))',
          color: isLiked ? '#FFF' : 'var(--ui-accent, #3E352B)'
        }}
        className={`p-1.5 rounded-full border border-[var(--ui-card-border, #C3B693)] shadow-xs transition-all duration-200 hover:scale-110 active:scale-95 ${className}`}
      >
        <Heart
          className={`w-4 h-4 ${isLiked ? 'fill-white text-white' : 'text-current'}`}
          strokeWidth={2.4}
        />
      </button>
    );
  }

  // Floating button for artwork cards & hero
  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label}
      aria-pressed={isLiked}
      className={`p-2 rounded-full backdrop-blur-md shadow-md transition-all duration-200 hover:scale-115 active:scale-90 ${
        isLiked
          ? 'bg-rose-600 text-white shadow-rose-900/30 ring-2 ring-rose-300/60'
          : 'bg-[#3E352B]/70 hover:bg-[#3E352B]/90 text-white/90'
      } ${className}`}
    >
      <Heart
        className={`w-4 h-4 transition-transform ${
          isLiked ? 'fill-white text-white scale-110' : 'text-white'
        }`}
        strokeWidth={2.4}
      />
    </button>
  );
}
