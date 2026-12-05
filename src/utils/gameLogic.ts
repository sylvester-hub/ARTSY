import type { Artist } from '../data/artists';
import type { Artwork } from '../data/artworks';
import type { QuizQuestion } from '../data/quizzes';

export interface JigsawLevelConfig {
  level: number;
  title: string;
  artworkId: string;
  artworkTitle: string;
  artist: string;
  image: string;
  rows: number;
  cols: number;
}

export const JIGSAW_LEVELS: JigsawLevelConfig[] = [
  {
    level: 1,
    title: 'مرحله ۱ · آسان',
    artworkId: 'mona_lisa',
    artworkTitle: 'مونالیزا',
    artist: 'لئوناردو داوینچی',
    image: '/assets/artworks/mona_lisa.jpg',
    rows: 3,
    cols: 3
  },
  {
    level: 2,
    title: 'مرحله ۲ · متوسط',
    artworkId: 'pearl_earring',
    artworkTitle: 'دختری با گوشواره مروارید',
    artist: 'یوهانس ورمیر',
    image: '/assets/artworks/pearl_earring.jpg',
    rows: 4,
    cols: 3
  },
  {
    level: 3,
    title: 'مرحله ۳ · چالشی',
    artworkId: 'great_wave',
    artworkTitle: 'موج عظیم کاناگاوا',
    artist: 'کاتسوشیکا هوکوسای',
    image: '/assets/artworks/great_wave.jpg',
    rows: 4,
    cols: 4
  },
  {
    level: 4,
    title: 'مرحله ۴ · استادانه',
    artworkId: 'starry_night',
    artworkTitle: 'شب پر ستاره',
    artist: 'وینسنت ون گوگ',
    image: '/assets/artworks/starry_night.jpg',
    rows: 4,
    cols: 5
  },
  {
    level: 5,
    title: 'مرحله ۵ · اسطوره‌ای',
    artworkId: 'las_meninas',
    artworkTitle: 'ندیمه‌ها',
    artist: 'دیه‌گو ولاسکس',
    image: '/assets/artworks/las_meninas.jpg',
    rows: 5,
    cols: 5
  }
];

export interface PieceEdges {
  top: number;    // 0 = flat, 1 = tab out, -1 = blank in
  right: number;
  bottom: number;
  left: number;
}

/**
 * Generates interlocking jigsaw edges for a rows x cols grid so every adjacent pair
 * has matching opposite tabs (+1 and -1), and outer borders are flat (0).
 */
export function generateJigsawEdges(rows: number, cols: number): PieceEdges[] {
  const edges: PieceEdges[] = Array.from({ length: rows * cols }, () => ({
    top: 0,
    right: 0,
    bottom: 0,
    left: 0
  }));

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      if (c < cols - 1) {
        const tab = (r + c) % 2 === 0 ? 1 : -1;
        edges[idx].right = tab;
        edges[idx + 1].left = -tab;
      }
      if (r < rows - 1) {
        const tab = (r * 3 + c) % 2 === 0 ? -1 : 1;
        edges[idx].bottom = tab;
        edges[(r + 1) * cols + c].top = -tab;
      }
    }
  }
  return edges;
}

export function getJigsawLevelConfig(level: number): JigsawLevelConfig {
  const found = JIGSAW_LEVELS.find((l) => l.level === level);
  return found ?? JIGSAW_LEVELS[0];
}

export function isJigsawSolved(boardSlots: Record<number, number>, totalPieces: number): boolean {
  if (totalPieces <= 0) return false;
  for (let i = 0; i < totalPieces; i++) {
    if (boardSlots[i] !== i) return false;
  }
  return true;
}

export function shuffleIndices(count: number, seedFn: () => number = Math.random): number[] {
  const arr = Array.from({ length: count }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(seedFn() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Normalize Arabic/Persian characters so live search matches regardless of ی/ي and ک/ك */
export function normalizePersian(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\u200c/g, ' ');
}

export function searchArtworks(query: string, artworks: Artwork[]): Artwork[] {
  const q = normalizePersian(query);
  if (!q) return [];
  return artworks.filter((art) => {
    const haystack = normalizePersian(
      `${art.title} ${art.artist} ${art.movement} ${art.museum} ${art.year} ${art.tags.join(' ')}`
    );
    return haystack.includes(q);
  });
}

export function searchArtists(query: string, artists: Artist[]): Artist[] {
  const q = normalizePersian(query);
  if (!q) return [];
  return artists.filter((artist) => {
    const workTitles = artist.works.map((w) => w.title).join(' ');
    const haystack = normalizePersian(
      `${artist.name} ${artist.englishName} ${artist.origin} ${artist.movement} ${workTitles} ${artist.tags.join(' ')}`
    );
    return haystack.includes(q);
  });
}

export function evaluateQuiz(
  questions: QuizQuestion[],
  selectedAnswers: Record<number, number>,
  passThreshold: number
): { correctCount: number; total: number; passed: boolean } {
  let correctCount = 0;
  questions.forEach((q, idx) => {
    if (selectedAnswers[idx] === q.correctIndex) {
      correctCount += 1;
    }
  });
  return {
    correctCount,
    total: questions.length,
    passed: correctCount >= passThreshold
  };
}

export function unlockNextQuizLevel(
  currentMaxUnlocked: number,
  completedLevel: number,
  passed: boolean,
  totalLevels = 4
): number {
  if (!passed) return currentMaxUnlocked;
  return Math.min(totalLevels, Math.max(currentMaxUnlocked, completedLevel + 1));
}

export function toPersianDigits(val: number | string): string {
  const map = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(val).replace(/\d/g, (d) => map[Number(d)]);
}

export function formatPersianTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  const mm = mins < 10 ? `0${mins}` : `${mins}`;
  const ss = secs < 10 ? `0${secs}` : `${secs}`;
  return `${toPersianDigits(mm)}:${toPersianDigits(ss)}`;
}
