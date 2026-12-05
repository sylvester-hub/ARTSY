export interface QuizQuestion {
  id: string;
  prompt: string;
  image: string;
  crop?: { posX: number; posY: number; scale: number };
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface QuizLevel {
  level: number;
  title: string;
  subtitle: string;
  timeLimitSeconds: number;
  passScore: number;
  questions: QuizQuestion[];
}

export const QUIZ_LEVELS: QuizLevel[] = [
  {
    level: 1,
    title: 'مبتدی',
    subtitle: '۵ اثر - ۱۰ سوال',
    timeLimitSeconds: 90,
    passScore: 3,
    questions: [
      {
        id: 'q1-1',
        prompt: 'این بخش از نقاشی متعلق به کدام اثر است؟',
        image: '/assets/artworks/death_of_socrates.jpg',
        crop: { posX: 49, posY: 45, scale: 5.5 },
        options: ['سوگند هوراتی ها', 'مرگ سقراط', 'ندیمه ها', 'شام آخر'],
        correctIndex: 1,
        explanation: 'این جزئیات جام زهر شوکران در تابلوی «مرگ سقراط» اثر ژاک لویی داوید است.'
      },
      {
        id: 'q1-2',
        prompt: 'این اثر هنری متعلق به کدام هنرمند است؟',
        image: '/assets/artworks/great_wave.jpg',
        options: ['کلود مونه', 'کاتسوشیکا هوکوسای', 'گوستاو کلیمت', 'وینسنت ون گوگ'],
        correctIndex: 1,
        explanation: '«موج عظیم کاناگاوا» شاهکار چاپ چوبی کاتسوشیکا هوکوسای در سال ۱۸۳۱ است.'
      },
      {
        id: 'q1-3',
        prompt: '«شب پر ستاره» در چه سالی و در کدام شهر نقاشی شد؟',
        image: '/assets/artworks/starry_night.jpg',
        options: ['۱۸۸۹ در سنت‌رمی', '۱۸۸۵ در پاریس', '۱۸۹۳ در اسلو', '۱۸۷۴ در لندن'],
        correctIndex: 0,
        explanation: 'ون گوگ این اثر را در ژوئن ۱۸۸۹ از پنجره اتاقش در سنت‌رمی پروونس کشید.'
      },
      {
        id: 'q1-4',
        prompt: 'در کدام موزه می‌توان تابلوی «مونالیزا» را از نزدیک دید؟',
        image: '/assets/artworks/mona_lisa.jpg',
        options: ['موزه پرادو مادرید', 'موزه لوور پاریس', 'گالری اوفیتزی فلورانس', 'موزه مدرن نیویورک'],
        correctIndex: 1,
        explanation: 'مونالیزا مشهورترین اثر به نمایش درآمده در موزه لوور پاریس است.'
      },
      {
        id: 'q1-5',
        prompt: 'لقب مشهور تابلوی «دختری با گوشواره مروارید» چیست؟',
        image: '/assets/artworks/pearl_earring.jpg',
        options: ['بانوی لاجوردی', 'مونالیزای شمال', 'فرشته لاهه', 'طلوع هلندی'],
        correctIndex: 1,
        explanation: 'به دلیل نگاه رازآلود و بازی لطیف نور، این اثر به «مونالیزای شمال» مشهور است.'
      }
    ]
  },
  {
    level: 2,
    title: 'کاوشگر',
    subtitle: '۵ اثر - ۱۰ سوال',
    timeLimitSeconds: 90,
    passScore: 3,
    questions: [
      {
        id: 'q2-1',
        prompt: 'در پس‌زمینه تابلوی «ندیمه‌ها» تصویر چه کسانی در آینه دیده می‌شود؟',
        image: '/assets/artworks/las_meninas.jpg',
        crop: { posX: 46, posY: 42, scale: 2.6 },
        options: ['خود ولاسکس و همسرش', 'شاه فیلیپ چهارم و ملکه ماریانا', 'کاردینال‌های دربار', 'شاهدخت مارگاریتا'],
        correctIndex: 1,
        explanation: 'در آینه دیوار انتهایی بازتاب چهره شاه فیلیپ چهارم و ملکه دیده می‌شود.'
      },
      {
        id: 'q2-2',
        prompt: 'تابلوی «سیب‌زمینی‌خورها» در چه سبکی نقاشی شده است؟',
        image: '/assets/artworks/potato_eaters.jpg',
        options: ['رئالیسم اجتماعی', 'کوبیسم', 'سوررئالیسم', 'روکوکو'],
        correctIndex: 0,
        explanation: 'ون گوگ این اثر را با روحیه رئالیسم اجتماعی و رنگ‌های خاکی روستایی خلق کرد.'
      },
      {
        id: 'q2-3',
        prompt: 'موضوع اصلی تابلوی «سوگند هوراتی‌ها» چیست؟',
        image: '/assets/artworks/oath_horatii.jpg',
        options: ['سوگند وفاداری سه برادر برای دفاع از رم', 'جشن پیروزی اسکندر', 'وداع سقراط با شاگردان', 'تاج‌گذاری ناپلئون'],
        correctIndex: 0,
        explanation: 'سه برادر هوراتی در برابر پدرشان سوگند می‌خورند که برای جمهوری رم بجنگند.'
      },
      {
        id: 'q2-4',
        prompt: 'ادوارد مونک الهام خلق تابلوی «جیغ» را از کجا گرفت؟',
        image: '/assets/artworks/the_scream.jpg',
        options: ['دریای طوفانی شمال', 'غروب سرخ‌رنگ اسلو و اضطراب درونی', 'نمایشنامه شکسپیر', 'جنگ جهانی اول'],
        correctIndex: 1,
        explanation: 'هنگام قدم زدن در غروب اسلو، مونک آسمان را سرخ دید و فریادی در طبیعت حس کرد.'
      },
      {
        id: 'q2-5',
        prompt: 'ون گوگ نقاشی‌های «گل‌های آفتابگردان» را برای چه هدفی کشید؟',
        image: '/assets/artworks/sunflowers.jpg',
        options: ['تزیین اتاق دوستش پل گوگن در آرل', 'هدیه به موزه لوور', 'سفارش کلیسای پاریس', 'آموزش به کودکان'],
        correctIndex: 0,
        explanation: 'او مجموعه آفتابگردان را برای خوشامدگویی به پل گوگن در خانه زرد آرل نقاشی کرد.'
      }
    ]
  },
  {
    level: 3,
    title: 'تاریخ‌دان',
    subtitle: '۵ اثر - ۱۰ سوال',
    timeLimitSeconds: 90,
    passScore: 3,
    questions: [
      {
        id: 'q3-1',
        prompt: 'گوستاو کلیمت در خلق تابلوی «بوسه» از چه متریال ارزشمندی استفاده کرد؟',
        image: '/assets/artworks/the_kiss.jpg',
        options: ['ورق طلای واقعی', 'پودر لاجورد خالص', 'مروارید کوبیده', 'نقره مایع'],
        correctIndex: 0,
        explanation: '«بوسه» اوج دوره طلایی کلیمت با به‌کارگیری ورق‌های واقعی طلا است.'
      },
      {
        id: 'q3-2',
        prompt: 'تکنیک محوشدگی مرز سایه و نور در لبخند مونالیزا چه نام دارد؟',
        image: '/assets/artworks/mona_lisa.jpg',
        crop: { posX: 48, posY: 34, scale: 2.5 },
        options: ['اسفوماتو (Sfumato)', 'پوینتیلیسم', 'فرسکو', 'گواش'],
        correctIndex: 0,
        explanation: 'اسفوماتو به معنای دودی‌شدن و محو نرم مرز رنگ‌ها و سایه‌هاست.'
      },
      {
        id: 'q3-3',
        prompt: 'کوهی که در پس‌زمینه «موج عظیم کاناگاوا» آرام ایستاده کدام کوه است؟',
        image: '/assets/artworks/great_wave.jpg',
        crop: { posX: 55, posY: 64, scale: 2.5 },
        options: ['کوه فوجی', 'کوه آلپ', 'کوه المپ', 'کوه آرارات'],
        correctIndex: 0,
        explanation: 'این اثر بخشی از مجموعه «سی‌وشش چشم‌انداز کوه فوجی» اثر هوکوسای است.'
      },
      {
        id: 'q3-4',
        prompt: 'ساندرو بوتیچلی تابلوی «زایش ونوس» را بر اساس کدام دوره آفرید؟',
        image: '/assets/artworks/birth_of_venus.jpg',
        options: ['رنسانس آغازین فلورانس', 'امپرسیونیسم فرانسه', 'باروک اسپانیا', 'مدرنیسم'],
        correctIndex: 0,
        explanation: 'بوتیچلی حدود ۱۴۸۵ میلادی در فلورانس این اثر برجسته رنسانس را خلق کرد.'
      },
      {
        id: 'q3-5',
        prompt: 'رنگ آبی برجسته آسمان و دستار در آثار باروک و ژاپنی به ترتیب از چه رنگدانه‌هایی بود؟',
        image: '/assets/artworks/pearl_earring.jpg',
        crop: { posX: 56, posY: 24, scale: 2.3 },
        options: ['اولترامارین لاجوردی و آبی پروس', 'فیروزه و زعفران', 'ایندیگو و زغال', 'اخرا و سفید سرب'],
        correctIndex: 0,
        explanation: 'ورمیر از لاجورد طبیعی گران‌قیمت و هوکوسای از آبی پروس مصنوعی استفاده کردند.'
      }
    ]
  },
  {
    level: 4,
    title: 'اسطوره',
    subtitle: '۱۰ اثر - ۲۰ سوال',
    timeLimitSeconds: 120,
    passScore: 4,
    questions: [
      {
        id: 'q4-1',
        prompt: 'ون گوگ در نامه‌اش به امیل برنارد، آسمان پر ستاره را با چه چیزی مقایسه کرد؟',
        image: '/assets/artworks/starry_night.jpg',
        options: ['چمنزار سبزرنگ آمیخته با قاصدک‌ها', 'اقیانوس طوفانی شمال', 'گلستان‌های پاریس', 'کوهستان‌های برفی'],
        correctIndex: 0,
        explanation: 'او نوشت دوست دارد به آسمان پر ستاره بپردازد همان‌طور که در روز چمنزاری با قاصدک‌ها می‌کشد.'
      },
      {
        id: 'q4-2',
        prompt: 'در تابلوی «مرگ سقراط»، شاگردی که با اندوه پای تخت نشسته کیست؟',
        image: '/assets/artworks/death_of_socrates.jpg',
        crop: { posX: 18, posY: 66, scale: 2.3 },
        options: ['افلاطون', 'ارسطو', 'کریتون', 'اسکندر'],
        correctIndex: 0,
        explanation: 'داوید افلاطون را به‌عنوان راوی صحنه به شکل پیرمردی متفکر در پای تخت نشان داده است.'
      },
      {
        id: 'q4-3',
        prompt: 'سازه مذهبی باریک در میانه دهکده «شب پر ستاره» الهام‌گرفته از کجاست؟',
        image: '/assets/artworks/starry_night.jpg',
        crop: { posX: 60, posY: 78, scale: 2.5 },
        options: ['کلیساهای زادگاه ون گوگ در هلند', 'کلیسای نوتردام پاریس', 'معبد آتن', 'برج ایفل'],
        correctIndex: 0,
        explanation: 'مناره نوک‌تیز دهکده یادآور خاطرات کودکی ون گوگ از کلیساهای هلند است.'
      },
      {
        id: 'q4-4',
        prompt: 'در تابلوی «زایش ونوس» دو پیکره بال‌دار سمت چپ چه کسانی هستند؟',
        image: '/assets/artworks/birth_of_venus.jpg',
        crop: { posX: 18, posY: 32, scale: 2.2 },
        options: ['زفیر (باد غرب) و اورا', 'آپولو و آرتمیس', 'زئوس و هرا', 'مرکوری و پالاس'],
        correctIndex: 0,
        explanation: 'زفیر و همسرش اورا با نسیم بهاری صدف ونوس را به ساحل هدایت می‌کنند.'
      },
      {
        id: 'q4-5',
        prompt: 'رنگ گرم و نور خالص در «شب پر ستاره» چگونه حس حرکت کیهانی می‌سازد؟',
        image: '/assets/artworks/starry_night.jpg',
        crop: { posX: 84, posY: 20, scale: 2.4 },
        options: ['با گرداب‌های ریتمیک و هاله‌های هم‌مرکز', 'با خطوط صاف هندسی', 'با قاب‌بندی سیاه و سفید', 'با تک‌رنگ خاکستری'],
        correctIndex: 0,
        explanation: 'ضربه‌قلم‌های چرخان و هاله‌های هم‌مرکز پیرامون ماه و ستارگان حس تلاطم و جریان می‌آفرینند.'
      }
    ]
  }
];
