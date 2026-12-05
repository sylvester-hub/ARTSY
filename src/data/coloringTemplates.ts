export interface ColoringRegion {
  id: string;
  label: string;
  d: string;
  strokeWidth?: number;
}

export interface ColoringTemplate {
  id: string;
  title: string;
  artist: string;
  viewBox: string;
  regions: ColoringRegion[];
  /** Purely decorative interior black linework strokes (non-fillable accent lines for authentic vector engraving look) */
  accentLines: { d: string; strokeWidth?: number }[];
}

export const COLORING_TEMPLATES: ColoringTemplate[] = [
  {
    id: 'starry_night',
    title: 'شب پر ستاره',
    artist: 'وینسنت ون گوگ',
    viewBox: '0 0 600 420',
    regions: [
      { id: 'sky-base', label: 'آسمان شب', d: 'M0,0 H600 V272 C490,235 390,240 310,268 C220,248 110,230 0,266 Z' },
      // Flowing multi-lobed Van Gogh central vortex
      { id: 'swirl-band-1', label: 'موج بزرگ آسمان', d: 'M142,102 C195,55 290,46 356,88 C412,124 416,184 366,204 C324,220 278,194 274,158 C272,134 294,116 318,124 C338,132 336,158 314,162 C298,164 290,148 302,138 C326,154 368,140 374,116 C380,92 316,74 250,82 C202,88 168,108 142,102 Z' },
      { id: 'swirl-band-2', label: 'موج پایینی آسمان', d: 'M216,158 C252,208 326,222 396,202 C448,186 476,154 486,122 C454,154 412,174 352,182 C294,190 250,174 216,158 Z' },
      { id: 'swirl-band-3', label: 'جریان ابر چپ', d: 'M12,132 C62,92 142,88 196,122 C226,142 214,182 174,188 C134,194 98,164 46,166 C26,167 16,162 12,132 Z' },

      // Moon + clean concentric full-circle halos clipped inside canvas
      { id: 'moon-halo-outer', label: 'هاله بیرونی ماه', d: 'M535,70 m-64,0 a64,64 0 1,0 128,0 a64,64 0 1,0 -128,0' },
      { id: 'moon-halo-mid', label: 'هاله میانی ماه', d: 'M535,70 m-45,0 a45,45 0 1,0 90,0 a45,45 0 1,0 -90,0' },
      { id: 'moon-halo-inner', label: 'درخشش نزدیک ماه', d: 'M535,70 m-30,0 a30,30 0 1,0 60,0 a30,30 0 1,0 -60,0' },
      { id: 'moon-crescent', label: 'هلال ماه', d: 'M540,48 C558,52 566,70 558,86 C550,98 530,100 518,88 C534,90 542,78 538,64 C536,56 534,50 540,48 Z' },

      // Radiant Stars (halo + core)
      { id: 'star-1-halo', label: 'هاله ستاره اول', d: 'M86,48 m-24,0 a24,24 0 1,0 48,0 a24,24 0 1,0 -48,0' },
      { id: 'star-1-core', label: 'هسته ستاره اول', d: 'M86,48 m-10,0 a10,10 0 1,0 20,0 a10,10 0 1,0 -20,0' },
      { id: 'star-2-halo', label: 'هاله ستاره دوم', d: 'M218,36 m-20,0 a20,20 0 1,0 40,0 a20,20 0 1,0 -40,0' },
      { id: 'star-2-core', label: 'هسته ستاره دوم', d: 'M218,36 m-8,0 a8,8 0 1,0 16,0 a8,8 0 1,0 -16,0' },
      { id: 'star-3-halo', label: 'هاله ستاره سوم', d: 'M368,38 m-22,0 a22,22 0 1,0 44,0 a22,22 0 1,0 -44,0' },
      { id: 'star-3-core', label: 'هسته ستاره سوم', d: 'M368,38 m-9,0 a9,9 0 1,0 18,0 a9,9 0 1,0 -18,0' },
      { id: 'star-4-halo', label: 'هاله ستاره چهارم', d: 'M440,86 m-24,0 a24,24 0 1,0 48,0 a24,24 0 1,0 -48,0' },
      { id: 'star-4-core', label: 'هسته ستاره چهارم', d: 'M440,86 m-10,0 a10,10 0 1,0 20,0 a10,10 0 1,0 -20,0' },
      { id: 'star-5-halo', label: 'هاله ستاره ناهید', d: 'M222,208 m-26,0 a26,26 0 1,0 52,0 a26,26 0 1,0 -52,0' },
      { id: 'star-5-core', label: 'هسته ستاره ناهید', d: 'M222,208 m-11,0 a11,11 0 1,0 22,0 a11,11 0 1,0 -22,0' },
      { id: 'star-6-halo', label: 'هاله ستاره چپ', d: 'M34,82 m-17,0 a17,17 0 1,0 34,0 a17,17 0 1,0 -34,0' },
      { id: 'star-6-core', label: 'هسته ستاره چپ', d: 'M34,82 m-7,0 a7,7 0 1,0 14,0 a7,7 0 1,0 -14,0' },

      // Rolling Alpilles Mountains
      { id: 'mountain-back', label: 'رشته‌کوه دوردست', d: 'M0,262 C78,236 146,226 226,252 C310,276 382,216 496,226 C546,230 578,242 600,246 V294 H0 Z' },
      { id: 'mountain-front', label: 'تپه‌های نزدیک دهکده', d: 'M0,290 C105,274 195,258 292,284 C394,310 472,252 600,276 V328 H0 Z' },

      // Village Ground & Olive Trees
      { id: 'village-ground', label: 'دشت و مزارع دهکده', d: 'M0,322 H600 V420 H0 Z' },
      { id: 'bush-cluster-right', label: 'درختان پشت دهکده', d: 'M370,334 C382,308 410,302 426,316 C446,294 478,294 494,314 C516,292 548,294 564,312 C580,304 592,306 600,314 V348 H370 Z' },

      // Church
      { id: 'church-spire', label: 'مناره کلیسا', d: 'M336,315 C340,270 342,230 345,204 C348,230 350,270 354,315 Z' },
      { id: 'church-tower', label: 'برج کلیسا', d: 'M331,315 H359 V352 H331 Z' },
      { id: 'church-roof', label: 'سقف کلیسا', d: 'M316,338 L345,314 L374,338 Z' },
      { id: 'church-body', label: 'بدنه کلیسا', d: 'M322,338 H368 V372 H322 Z' },

      // Village Houses
      { id: 'house-1-roof', label: 'سقف کلبه اول', d: 'M242,350 L268,330 L294,350 Z' },
      { id: 'house-1-wall', label: 'دیوار کلبه اول', d: 'M248,350 H288 V378 H248 Z' },
      { id: 'house-2-roof', label: 'سقف کلبه دوم', d: 'M382,354 L412,334 L442,354 Z' },
      { id: 'house-2-wall', label: 'دیوار کلبه دوم', d: 'M388,354 H436 V382 H388 Z' },
      { id: 'house-3-roof', label: 'سقف کلبه سوم', d: 'M454,364 L488,342 L522,364 Z' },
      { id: 'house-3-wall', label: 'دیوار کلبه سوم', d: 'M460,364 H516 V398 H460 Z' },
      { id: 'house-4-roof', label: 'سقف کلبه چهارم', d: 'M186,366 L218,344 L250,366 Z' },
      { id: 'house-4-wall', label: 'دیوار کلبه چهارم', d: 'M192,366 H244 V400 H192 Z' },
      { id: 'house-5-roof', label: 'سقف کلبه جلو', d: 'M302,386 L340,362 L378,386 Z' },
      { id: 'house-5-wall', label: 'دیوار کلبه جلو', d: 'M308,386 H372 V418 H308 Z' },

      // Organic Flame-Curved Cypress Tree
      { id: 'cypress-outer', label: 'تنه بیرونی درخت سرو', d: 'M62,420 C56,350 74,282 88,218 C100,164 88,118 104,76 C110,118 118,154 118,196 C126,138 118,74 134,24 C144,82 146,136 154,188 C166,146 168,108 178,94 C186,144 176,204 174,256 C188,308 196,360 198,420 Z' },
      { id: 'cypress-inner-flame', label: 'شعله میانی سرو', d: 'M100,420 C98,344 114,264 126,190 C134,138 134,92 140,64 C146,118 142,188 148,256 C158,314 162,366 158,420 Z' },
      { id: 'cypress-side-tip', label: 'شاخه چپ سرو', d: 'M52,374 C40,322 46,274 62,226 C72,276 74,324 76,368 Z' },
      { id: 'foreground-bushes-left', label: 'بوته‌های پایین چپ', d: 'M0,382 C20,362 42,366 56,382 C70,370 86,374 96,392 V420 H0 Z' }
    ],
    accentLines: [
      { d: 'M18,32 C68,18 126,22 174,40', strokeWidth: 2 },
      { d: 'M256,28 C302,16 332,20 364,34', strokeWidth: 2 },
      { d: 'M436,34 C462,20 486,20 508,32', strokeWidth: 2 },
      { d: 'M158,136 C206,104 268,94 326,110', strokeWidth: 2 },
      { d: 'M126,184 C182,196 226,174 264,148', strokeWidth: 2 },
      { d: 'M348,250 C422,222 496,232 562,254', strokeWidth: 2 },
      { d: 'M118,402 C116,326 128,252 136,184', strokeWidth: 2.2 },
      { d: 'M82,406 C80,342 94,280 104,220', strokeWidth: 2 },
      { d: 'M172,406 C174,348 164,292 158,242', strokeWidth: 2 }
    ]
  },
  {
    id: 'great_wave',
    title: 'موج عظیم کاناگاوا',
    artist: 'کاتسوشیکا هوکوسای',
    viewBox: '0 0 600 420',
    regions: [
      { id: 'sky-paper', label: 'آسمان', d: 'M0,0 H600 V320 H0 Z' },
      { id: 'fuji-body', label: 'دامنه کوه فوجی', d: 'M300,285 L370,215 L440,285 Z' },
      { id: 'fuji-snow', label: 'قله برفی فوجی', d: 'M348,237 L370,215 L392,237 L378,232 L370,240 L360,232 Z' },
      { id: 'sea-deep-base', label: 'دریای آبی پایین', d: 'M0,280 Q150,240 280,295 Q420,340 600,265 V420 H0 Z' },
      { id: 'great-wave-body', label: 'بدنه موج عظیم', d: 'M25,280 Q85,120 215,92 Q315,74 352,140 Q310,122 255,148 Q195,176 215,250 Q235,305 320,330 Q185,345 25,280 Z' },
      { id: 'great-wave-foam', label: 'کف سفید موج بزرگ', d: 'M182,102 Q255,66 340,104 Q375,122 390,152 Q364,142 350,158 Q338,140 318,154 Q306,134 282,146 Q245,128 195,152 Z' },
      { id: 'small-wave-right', label: 'موج سمت راست', d: 'M430,295 Q515,245 600,195 V315 Q520,320 430,295 Z' },
      { id: 'boat-1', label: 'قایق ماهیگیری چپ', d: 'M115,242 Q185,285 268,302 L254,316 Q172,296 105,254 Z' },
      { id: 'boat-2', label: 'قایق ماهیگیری میانی', d: 'M280,298 Q375,326 475,274 L468,292 Q370,342 272,312 Z' },
      { id: 'signature-box', label: 'کادر امضا و عنوان', d: 'M32,24 H76 V112 H32 Z' }
    ],
    accentLines: [
      { d: 'M85,245 Q140,155 230,132', strokeWidth: 2.2 },
      { d: 'M110,275 Q165,195 225,180', strokeWidth: 2 },
      { d: 'M12,350 Q120,320 230,360 Q360,395 585,335', strokeWidth: 2 },
      { d: 'M460,260 Q530,235 590,215', strokeWidth: 2 }
    ]
  },
  {
    id: 'sunflowers',
    title: 'گل‌های آفتابگردان',
    artist: 'وینسنت ون گوگ',
    viewBox: '0 0 600 420',
    regions: [
      { id: 'wall-bg', label: 'دیوار پس‌زمینه', d: 'M0,0 H600 V310 H0 Z' },
      { id: 'table-surface', label: 'سطح میز', d: 'M0,310 H600 V420 H0 Z' },
      { id: 'vase-top', label: 'نیمه بالایی گلدان', d: 'M235,230 H365 L382,300 H218 Z' },
      { id: 'vase-bottom', label: 'نیمه پایینی گلدان', d: 'M218,300 H382 L355,392 H245 Z' },
      { id: 'stem-1', label: 'ساقه چپ', d: 'M245,230 L205,155 L218,150 L258,230 Z' },
      { id: 'stem-2', label: 'ساقه میانی', d: 'M294,230 V120 H308 V230 Z' },
      { id: 'stem-3', label: 'ساقه راست', d: 'M342,230 L390,155 L402,162 L354,230 Z' },

      // Sunflower 1 (Top Center)
      { id: 'flower-1-petals', label: 'گلبرگ‌های آفتابگردان بالایی', d: 'M300,32 L316,58 L345,48 L338,76 L364,92 L338,108 L345,136 L316,126 L300,152 L284,126 L255,136 L262,108 L236,92 L262,76 L255,48 L284,58 Z' },
      { id: 'flower-1-center', label: 'مرکز آفتابگردان بالایی', d: 'M300,68 A24,24 0 1,0 300.1,68 Z' },

      // Sunflower 2 (Left)
      { id: 'flower-2-petals', label: 'گلبرگ‌های آفتابگردان چپ', d: 'M202,94 L216,118 L242,110 L236,134 L258,148 L236,162 L242,186 L216,178 L202,202 L188,178 L162,186 L168,162 L146,148 L168,134 L162,110 L188,118 Z' },
      { id: 'flower-2-center', label: 'مرکز آفتابگردان چپ', d: 'M202,126 A22,22 0 1,0 202.1,126 Z' },

      // Sunflower 3 (Right)
      { id: 'flower-3-petals', label: 'گلبرگ‌های آفتابگردان راست', d: 'M400,96 L414,120 L440,112 L434,136 L456,150 L434,164 L440,188 L414,180 L400,204 L386,180 L360,188 L366,164 L344,150 L366,136 L360,112 L386,120 Z' },
      { id: 'flower-3-center', label: 'مرکز آفتابگردان راست', d: 'M400,128 A22,22 0 1,0 400.1,128 Z' },

      // Sunflower 4 (Front Center)
      { id: 'flower-4-petals', label: 'گلبرگ‌های آفتابگردان میانی', d: 'M300,142 L314,164 L338,158 L332,180 L352,194 L332,208 L338,230 L314,224 L300,246 L286,224 L262,230 L268,208 L248,194 L268,180 L262,158 L286,164 Z' },
      { id: 'flower-4-center', label: 'مرکز آفتابگردان میانی', d: 'M300,174 A20,20 0 1,0 300.1,174 Z' }
    ],
    accentLines: [
      { d: 'M252,320 H348', strokeWidth: 2 },
      { d: 'M290,92 Q300,82 310,92', strokeWidth: 1.8 }
    ]
  },
  {
    id: 'the_scream',
    title: 'جیغ',
    artist: 'ادوارد مونک',
    viewBox: '0 0 600 420',
    regions: [
      { id: 'sky-band-1', label: 'نوار بالایی آسمان', d: 'M0,0 H600 V58 Q410,82 220,52 Q110,36 0,62 Z' },
      { id: 'sky-band-2', label: 'نوار میانی آسمان سرخ', d: 'M0,62 Q110,36 220,52 Q410,82 600,58 V116 Q420,145 240,110 Q120,86 0,118 Z' },
      { id: 'sky-band-3', label: 'نوار افق طلایی', d: 'M0,118 Q120,86 240,110 Q420,145 600,116 V165 Q420,185 260,162 Q120,140 0,168 Z' },
      { id: 'fjord-water', label: 'دریاچه و امواج آبدره', d: 'M0,168 Q120,140 260,162 Q420,185 600,165 V420 H250 L0,250 Z' },
      { id: 'bridge-deck', label: 'سطح چوبی پل', d: 'M0,210 L415,420 H245 L0,275 Z' },
      { id: 'bridge-rail', label: 'نرده پل', d: 'M0,175 L480,420 H415 L0,210 Z' },
      { id: 'scream-cloak', label: 'ردای تیره پیکره', d: 'M262,272 Q290,262 322,272 Q342,338 338,420 H254 Q250,340 262,272 Z' },
      { id: 'scream-face', label: 'چهره مضطرب', d: 'M292,196 C318,196 326,225 316,258 C306,274 282,274 272,258 C262,225 270,196 292,196 Z' },
      { id: 'scream-mouth', label: 'دهان فریاد', d: 'M292,240 A7,11 0 1,0 292.1,240 Z' }
    ],
    accentLines: [
      { d: 'M278,224 A4,4 0 1,0 278.1,224 Z', strokeWidth: 2.5 },
      { d: 'M306,224 A4,4 0 1,0 306.1,224 Z', strokeWidth: 2.5 },
      { d: 'M264,274 Q266,245 274,225', strokeWidth: 3 },
      { d: 'M320,274 Q318,245 310,225', strokeWidth: 3 },
      { d: 'M395,255 Q460,230 535,260', strokeWidth: 2 },
      { d: 'M420,300 Q490,275 565,305', strokeWidth: 2 }
    ]
  }
];
