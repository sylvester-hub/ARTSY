import { Instagram, Send } from 'lucide-react';
import type { AppView } from './Header';
import { soundEngine } from '../utils/soundEngine';

interface FooterProps {
  onNavigate: (view: AppView) => void;
  onOpenAbout: () => void;
  onOpenContact: () => void;
}

export function Footer({ onNavigate, onOpenAbout, onOpenContact }: FooterProps) {
  return (
    <footer
      style={{
        backgroundColor: 'var(--art-frame-bg, #D5C9A8)',
        borderColor: 'var(--art-frame-border, #C4B793)'
      }}
      className="w-full border-t mt-12 py-5 px-6 backdrop-blur-[2px] transition-colors duration-1000"
    >
      <div className="max-w-[1000px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
        {/* Right in RTL: Navigation Links */}
        <nav style={{ color: 'var(--ui-text-color)' }} className="flex items-center gap-6 text-sm font-bold">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onOpenAbout();
            }}
            className="hover:opacity-80 transition-opacity whitespace-nowrap"
          >
            درباره ما
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onOpenContact();
            }}
            className="hover:opacity-80 transition-opacity whitespace-nowrap"
          >
            راه‌های ارتباطی
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onNavigate('home');
            }}
            className="hover:opacity-80 transition-opacity whitespace-nowrap"
          >
            صفحه اصلی
          </button>
        </nav>

        {/* Center: Official ARTSY Logo */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            onNavigate('home');
          }}
          aria-label="آرت‌زی - صفحه اصلی"
          className="focus:outline-none"
        >
          <div className="w-[54px] h-[88px] overflow-hidden flex items-center justify-center">
            <img
              src="/assets/aistudio/logo_c7a0e443.png"
              alt="لوگوی آرت‌زی"
              className="w-[218%] max-w-none shrink-0"
            />
          </div>
        </button>

        {/* Left in RTL: Social Icons */}
        <div style={{ color: 'var(--ui-accent)' }} className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onOpenContact();
            }}
            aria-label="پینترست آرت‌زی"
            className="p-2 rounded-full hover:bg-[var(--ui-card-bg)] transition-colors"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <circle cx="12" cy="12" r="9.5" />
              <path d="M9.5 16.5c.3-1.4 1-4.3 1-4.3s-.25-.5-.25-1.25c0-1.17.68-2.05 1.52-2.05.72 0 1.06.54 1.06 1.18 0 .72-.46 1.8-.7 2.8-.2.84.42 1.52 1.24 1.52 1.5 0 2.64-1.58 2.64-3.86 0-2.02-1.45-3.43-3.52-3.43-2.4 0-3.8 1.8-3.8 3.66 0 .72.28 1.5.62 1.92.07.08.08.16.06.25l-.23.95c-.04.15-.12.18-.28.11-1.05-.49-1.7-2.02-1.7-3.25 0-2.64 1.92-5.07 5.54-5.07 2.9 0 5.16 2.07 5.16 4.84 0 2.89-1.82 5.21-4.35 5.21-.85 0-1.65-.44-1.92-.96l-.52 1.99c-.19.73-.7 1.64-1.04 2.2" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onOpenContact();
            }}
            aria-label="تلگرام آرت‌زی"
            className="p-2 rounded-full hover:bg-[var(--ui-card-bg)] transition-colors"
          >
            <Send className="w-5 h-5" strokeWidth={1.8} />
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onOpenContact();
            }}
            aria-label="اینستاگرام آرت‌زی"
            className="p-2 rounded-full hover:bg-[var(--ui-card-bg)] transition-colors"
          >
            <Instagram className="w-5 h-5" strokeWidth={1.8} />
          </button>
        </div>
      </div>
    </footer>
  );
}
