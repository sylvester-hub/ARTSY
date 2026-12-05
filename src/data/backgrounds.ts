export interface ImpressionistBackground {
  id: string;
  title: string;
  artist: string;
  year: string;
  image: string;
  /** Predominant color family for harmonized artwork container tinting */
  tone: string;
  /** Translucent container background color harmonized with the painting */
  frameBg: string;
  /** Harmonized container border color */
  frameBorder: string;
  /** Subtle warm/cool atmospheric wash over the full-bleed background for crisp legibility */
  veilBg: string;
  /** Harmonized button background color */
  buttonBg: string;
  /** Harmonized button text color */
  buttonText: string;
  /** Harmonized search bar background */
  searchBg: string;
  /** Harmonized search bar border */
  searchBorder: string;
  /** Harmonized search icon background */
  searchIcon: string;
  /** Harmonized primary text color */
  textColor: string;
  /** Harmonized icon / accent color */
  accentColor: string;
  /** Harmonized secondary card / box background */
  cardBg: string;
  /** Harmonized secondary card / box border */
  cardBorder: string;
  /** Harmonized muted subtext color */
  subtext: string;
}

export const BACKGROUND_ROTATION_INTERVAL_MS = 2 * 60 * 1000; // 2 minutes (120,000 ms)

export const IMPRESSIONIST_BACKGROUNDS: ImpressionistBackground[] = [
  {
    id: 'seine_morning',
    title: 'صبح روی رود سن در نزدیکی ژیورنی',
    artist: 'کلود مونه',
    year: '۱۸۹۷',
    image: '/assets/backgrounds/bg_seine_morning.jpg',
    tone: 'blue',
    frameBg: 'rgba(182, 206, 224, 0.78)',
    frameBorder: 'rgba(116, 148, 174, 0.9)',
    veilBg: 'rgba(232, 240, 246, 0.46)',
    buttonBg: '#2D527D',
    buttonText: '#F0F5F9',
    searchBg: 'rgba(215, 230, 245, 0.9)',
    searchBorder: 'rgba(116, 148, 174, 0.9)',
    searchIcon: '#2D527D',
    textColor: '#1B3147',
    accentColor: '#2D527D',
    cardBg: 'rgba(200, 220, 238, 0.75)',
    cardBorder: 'rgba(130, 162, 190, 0.8)',
    subtext: '#385472'
  },
  {
    id: 'waterloo_fog',
    title: 'پل واترلو، اثر مه',
    artist: 'کلود مونه',
    year: '۱۹۰۳',
    image: '/assets/backgrounds/bg_waterloo_fog.jpg',
    tone: 'lavender',
    frameBg: 'rgba(208, 200, 226, 0.78)',
    frameBorder: 'rgba(146, 136, 172, 0.9)',
    veilBg: 'rgba(242, 237, 248, 0.38)',
    buttonBg: '#4F4270',
    buttonText: '#F4F0FA',
    searchBg: 'rgba(225, 218, 242, 0.9)',
    searchBorder: 'rgba(146, 136, 172, 0.9)',
    searchIcon: '#4F4270',
    textColor: '#2B2142',
    accentColor: '#4F4270',
    cardBg: 'rgba(220, 212, 236, 0.75)',
    cardBorder: 'rgba(160, 148, 190, 0.8)',
    subtext: '#4E3E6E'
  },
  {
    id: 'vetheuil_fog',
    title: 'وتوی در مه',
    artist: 'کلود مونه',
    year: '۱۸۷۹',
    image: '/assets/backgrounds/bg_vetheuil_fog.jpg',
    tone: 'sage',
    frameBg: 'rgba(198, 214, 209, 0.78)',
    frameBorder: 'rgba(134, 156, 149, 0.9)',
    veilBg: 'rgba(238, 243, 239, 0.40)',
    buttonBg: '#3B594E',
    buttonText: '#F0F6F4',
    searchBg: 'rgba(215, 232, 224, 0.9)',
    searchBorder: 'rgba(134, 156, 149, 0.9)',
    searchIcon: '#3B594E',
    textColor: '#20332B',
    accentColor: '#3B594E',
    cardBg: 'rgba(212, 228, 222, 0.75)',
    cardBorder: 'rgba(150, 174, 166, 0.8)',
    subtext: '#38544B'
  },
  {
    id: 'water_lilies_soft',
    title: 'نیلوفرهای آبی (آرامش آب)',
    artist: 'کلود مونه',
    year: '۱۹۱۶',
    image: '/assets/backgrounds/bg_water_lilies_soft.jpg',
    tone: 'ochre',
    frameBg: 'rgba(224, 212, 174, 0.78)',
    frameBorder: 'rgba(162, 146, 108, 0.9)',
    veilBg: 'rgba(246, 240, 220, 0.38)',
    buttonBg: '#6A4D24',
    buttonText: '#FAF4EC',
    searchBg: 'rgba(240, 228, 200, 0.9)',
    searchBorder: 'rgba(162, 146, 108, 0.9)',
    searchIcon: '#6A4D24',
    textColor: '#3D2A12',
    accentColor: '#6A4D24',
    cardBg: 'rgba(234, 222, 188, 0.75)',
    cardBorder: 'rgba(180, 162, 122, 0.8)',
    subtext: '#5C4420'
  },
  {
    id: 'san_giorgio_dusk',
    title: 'سن جورجو ماجوره در گرگ‌ومیش',
    artist: 'کلود مونه',
    year: '۱۹۰۸',
    image: '/assets/backgrounds/bg_san_giorgio_dusk.jpg',
    tone: 'amber',
    frameBg: 'rgba(232, 204, 174, 0.78)',
    frameBorder: 'rgba(176, 138, 104, 0.9)',
    veilBg: 'rgba(248, 236, 222, 0.40)',
    buttonBg: '#7A3E24',
    buttonText: '#FAF0EC',
    searchBg: 'rgba(242, 222, 205, 0.9)',
    searchBorder: 'rgba(176, 138, 104, 0.9)',
    searchIcon: '#7A3E24',
    textColor: '#422013',
    accentColor: '#7A3E24',
    cardBg: 'rgba(242, 216, 192, 0.75)',
    cardBorder: 'rgba(192, 150, 118, 0.8)',
    subtext: '#6B3820'
  }
];

export function getNextBackgroundIndex(currentIndex: number, total: number): number {
  if (total <= 0) return 0;
  return (currentIndex + 1) % total;
}
