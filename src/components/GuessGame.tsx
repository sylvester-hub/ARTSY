import { useState } from 'react';
import { toPersianDigits } from '../utils/gameLogic';
import { soundEngine } from '../utils/soundEngine';

interface GuessGameProps {
  onCelebrate: () => void;
}

interface GuessRound {
  id: string;
  image: string;
  crop: { posX: number; posY: number; scale: number };
  emojis: string;
  emojiHint: string;
  correct: string;
  options: [string, string, string, string];
}

const GUESS_ROUNDS: GuessRound[] = [
  {
    id: 'g-socrates',
    image: '/assets/artworks/death_of_socrates.jpg',
    crop: { posX: 49, posY: 45, scale: 5.5 },
    emojis: '🏛️ 🍷 📜 👴🏻',
    emojiHint: 'فیلسوف یونانی و جام شوکران',
    correct: 'مرگ سقراط',
    options: ['سوگند هوراتی ها', 'مرگ سقراط', 'ندیمه ها', 'شام آخر']
  },
  {
    id: 'g-starry',
    image: '/assets/artworks/starry_night.jpg',
    crop: { posX: 84, posY: 20, scale: 2.9 },
    emojis: '🌌 🌙 🌲 🎨',
    emojiHint: 'آسمان چرخان بر فراز دهکده',
    correct: 'شب پر ستاره',
    options: ['سیب زمینی خورها', 'شب پر ستاره', 'موج عظیم کاناگاوا', 'جیغ']
  },
  {
    id: 'g-pearl',
    image: '/assets/artworks/pearl_earring.jpg',
    crop: { posX: 54, posY: 58, scale: 3.1 },
    emojis: '🧕🏻 💎 ✨ 🇳🇱',
    emojiHint: 'مونالیزای شمال با گوشواره درخشان',
    correct: 'دختری با گوشواره مروارید',
    options: ['دختری با گوشواره مروارید', 'مونالیزا', 'زایش ونوس', 'ندیمه ها']
  },
  {
    id: 'g-wave',
    image: '/assets/artworks/great_wave.jpg',
    crop: { posX: 40, posY: 32, scale: 2.5 },
    emojis: '🌊 🗻 🛶 🇯🇵',
    emojiHint: 'موج خروشان روبه‌روی کوه مقدس',
    correct: 'موج عظیم کاناگاوا',
    options: ['زایش ونوس', 'موج عظیم کاناگاوا', 'بوسه', 'شب پر ستاره']
  },
  {
    id: 'g-sunflowers',
    image: '/assets/artworks/sunflowers.jpg',
    crop: { posX: 48, posY: 36, scale: 2.6 },
    emojis: '🌻 🏺 💛 🎨',
    emojiHint: 'گلدان زرد و طلایی در آرل',
    correct: 'گل‌های آفتابگردان',
    options: ['بوسه', 'گل‌های آفتابگردان', 'سیب زمینی خورها', 'مرگ سقراط']
  },
  {
    id: 'g-scream',
    image: '/assets/artworks/the_scream.jpg',
    crop: { posX: 48, posY: 56, scale: 2.7 },
    emojis: '😱 🌉 🔥 🇳🇴',
    emojiHint: 'فریاد اضطراب زیر آسمان سرخ',
    correct: 'جیغ',
    options: ['جیغ', 'مونالیزا', 'سوگند هوراتی ها', 'بوسه']
  }
];

export function GuessGame({ onCelebrate }: GuessGameProps) {
  const [mode, setMode] = useState<'crop' | 'emoji'>('crop');
  const [roundIdx, setRoundIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [answeredRounds, setAnsweredRounds] = useState<Record<string, boolean>>({});

  const round = GUESS_ROUNDS[roundIdx];

  const handleSelectOption = (opt: string) => {
    setSelectedOpt(opt);
    const isCorrect = opt === round.correct;

    if (isCorrect) {
      if (!answeredRounds[round.id]) {
        setScore((s) => s + 10);
        setAnsweredRounds((prev) => ({ ...prev, [round.id]: true }));
      }
      soundEngine.playCelebration();
      onCelebrate();
    } else {
      soundEngine.playWrong();
    }
  };

  const goRound = (delta: number) => {
    soundEngine.playTap();
    setSelectedOpt(null);
    setRoundIdx((i) => (i + delta + GUESS_ROUNDS.length) % GUESS_ROUNDS.length);
  };

  return (
    <div className="max-w-[740px] mx-auto px-4 pt-3 pb-10">
      {/* Prompt & Mode Selector */}
      <div className="text-center mb-4">
        <div className="inline-flex items-center gap-1.5 p-1 rounded-full bg-[#DFD9B5] border border-[#A89B7C] mb-4">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              setMode('crop');
            }}
            className={`px-4 py-1.5 rounded-full text-xs font-extrabold transition-colors ${
              mode === 'crop'
                ? 'bg-[#444D36] text-[#F5E9C7]'
                : 'text-[#5E5242] hover:text-[#3E352B]'
            }`}
          >
            بخش زوم‌شده نقاشی
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              setMode('emoji');
            }}
            className={`px-4 py-1.5 rounded-full text-xs font-extrabold transition-colors ${
              mode === 'emoji'
                ? 'bg-[#444D36] text-[#F5E9C7]'
                : 'text-[#5E5242] hover:text-[#3E352B]'
            }`}
          >
            معمای ایموجی
          </button>
        </div>

        <h1 className="text-xl sm:text-2xl font-black text-[#4E4436]">
          {mode === 'crop'
            ? 'این بخش از نقاشی متعلق به کدام اثر است؟'
            : 'این ایموجی‌ها به کدام اثر هنری اشاره دارند؟'}
        </h1>
      </div>

      {/* Clue Box matching page_guess_014539ac.jpg */}
      <div className="max-w-[460px] mx-auto mb-7 rounded-[14px] border-2 border-[#C7BA97] bg-[#EFE4C4] p-2.5 shadow-sm">
        {mode === 'crop' ? (
          <div className="w-full h-[230px] sm:h-[260px] rounded-[10px] overflow-hidden bg-[#2E261C]">
            <img
              src={round.image}
              alt="بخش بزرگنمایی شده از اثر"
              style={{
                transform: `scale(${round.crop.scale})`,
                transformOrigin: `${round.crop.posX}% ${round.crop.posY}%`
              }}
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div
            data-testid="guess-emoji-clue"
            className="w-full h-[230px] sm:h-[260px] rounded-[10px] bg-[#E5DAB9] flex flex-col items-center justify-center gap-3 px-4"
          >
            <div className="text-5xl sm:text-6xl tracking-widest select-none" dir="ltr">
              {round.emojis}
            </div>
            <p className="text-xs font-bold text-[#6C5F4E]">راهنما: {round.emojiHint}</p>
          </div>
        )}
      </div>

      {/* 4 Pill Radio Option Buttons matching page_guess_014539ac.jpg */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-w-[660px] mx-auto mb-6">
        {round.options.map((opt) => {
          const isSelected = selectedOpt === opt;
          const isCorrect = selectedOpt !== null && opt === round.correct;
          const isWrong = isSelected && opt !== round.correct;

          let btnStyle =
            'bg-[#F3E7C7] border-[#9D9676] text-[#4D4438] hover:bg-[#EAE0BE]';
          if (isCorrect) {
            btnStyle = 'bg-[#C8DFC0] border-[#4B7F42] text-[#1F4219]';
          } else if (isWrong) {
            btnStyle = 'bg-[#ECC4BC] border-[#B24B3C] text-[#6B1F16]';
          } else if (isSelected) {
            btnStyle = 'bg-[#D6CCB0] border-[#8D8065] text-[#3E352B]';
          }

          return (
            <button
              key={opt}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => handleSelectOption(opt)}
              className={`h-12 px-5 rounded-full border flex items-center justify-between text-base font-bold transition-all ${btnStyle}`}
            >
              <span className="flex-1 text-center">{opt}</span>
              <span
                className={`w-4 h-4 rounded-full border shrink-0 ${
                  isSelected
                    ? 'border-[#736955] bg-[#8E8268]'
                    : 'border-[#9D9676] bg-transparent'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Feedback & Score Row */}
      <div className="text-center mb-5 min-h-[24px]">
        {selectedOpt && (
          <p
            data-testid="guess-feedback"
            className={`text-sm font-extrabold ${
              selectedOpt === round.correct ? 'text-[#2D5E24]' : 'text-[#9B2C1F]'
            }`}
          >
            {selectedOpt === round.correct
              ? `آفرین! پاسخ درست «${round.correct}» است.`
              : `پاسخ صحیح «${round.correct}» بود.`}
          </p>
        )}
      </div>

      {/* Bottom Prev / Score / Next matching page_guess_014539ac.jpg */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => goRound(-1)}
          className="px-7 py-2.5 rounded-full bg-[#D9CEB2] border border-[#A89B7C] text-sm font-extrabold text-[#4D4438] hover:bg-[#CEC0A0] flex items-center gap-2"
        >
          <span>سوال قبل</span>
          <span aria-hidden="true">→</span>
        </button>

        <span
          data-testid="guess-score"
          className="text-sm font-extrabold text-[#5E5242] tabular-nums"
        >
          امتیاز: {toPersianDigits(score)} · ({toPersianDigits(roundIdx + 1)}/
          {toPersianDigits(GUESS_ROUNDS.length)})
        </span>

        <button
          type="button"
          onClick={() => goRound(1)}
          className="px-7 py-2.5 rounded-full bg-[#D9CEB2] border border-[#A89B7C] text-sm font-extrabold text-[#4D4438] hover:bg-[#CEC0A0] flex items-center gap-2"
        >
          <span aria-hidden="true">←</span>
          <span>سوال بعد</span>
        </button>
      </div>
    </div>
  );
}
