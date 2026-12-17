export const STAR_PRICE_IRT = 1480;
export const AML_THRESHOLD_IRT = 5_000_000;
export const STAR_PRESETS = [50, 100, 250, 500, 1000, 2500] as const;

export type HeroStatItem = {
  value: string;
  label: string;
};

export const HERO_STATS: HeroStatItem[] = [
  { value: "۱۵۰,۰۰۰+", label: "سفارش موفق تحویل‌شده" },
  { value: "زیر ۲ دقیقه", label: "میانگین زمان واریز آنی" },
  { value: "۹۹.۹٪", label: "نرخ موفقیت پرداخت‌ها" },
  { value: "۲۴/۷", label: "پشتیبانی آنلاین و تیکتی" },
  { value: "۰٪ کارمزد", label: "شفافیت کامل در قیمت‌گذاری" },
];

export type FeatureItem = {
  id: string;
  icon: "zap" | "at-sign" | "trending-up" | "shield-check" | "gift" | "headphones";
  title: string;
  description: string;
  badge?: string;
  featured?: boolean;
};

export const HOME_FEATURES: FeatureItem[] = [
  {
    id: "instant-delivery",
    icon: "zap",
    title: "تحویل آنی و کاملاً خودکار",
    description:
      "بلافاصله پس از تایید پرداخت شتابی، استارز به صورت خودکار و بدون نیاز به تایید دستی به حساب تلگرام شما واریز می‌شود.",
    badge: "کمتر از ۲ دقیقه",
    featured: true,
  },
  {
    id: "no-password",
    icon: "at-sign",
    title: "فقط با آیدی تلگرام، بدون رمز عبور",
    description:
      "برای دریافت استارز هرگز نیازی به رمز عبور، کد ورود یا دسترسی به حساب تلگرام شما نیست؛ فقط @username خود را وارد کنید.",
    badge: "امنیت حداکثری",
    featured: true,
  },
  {
    id: "live-rate",
    icon: "trending-up",
    title: "نرخ لحظه‌ای دلار و شفافیت قیمت",
    description:
      "قیمت استارز به صورت لحظه‌ای و بر اساس نرخ روز دلار محاسبه می‌شود و پیش از پرداخت، مبلغ نهایی را دقیق مشاهده می‌کنید.",
  },
  {
    id: "mtproto-check",
    icon: "shield-check",
    title: "استعلام هوشمند حساب تلگرام",
    description:
      "پیش از انتقال به درگاه بانکی، نام و مشخصات حساب مقصد استعلام گرفته می‌شود تا از ارسال اشتباه جلوگیری شود.",
  },
  {
    id: "gifts-and-bots",
    icon: "gift",
    title: "مناسب مینی‌اپ‌ها، ربات‌ها و هدیه",
    description:
      "از استارز برای خرید خدمات مینی‌اپ‌های تلگرام، حمایت از کانال‌ها یا ارسال هدیه (Gift) به دوستان خود استفاده کنید.",
  },
  {
    id: "ticket-support",
    icon: "headphones",
    title: "پشتیبانی سریع متصل به سفارش",
    description:
      "در پروفایل کاربری می‌توانید تیکت پشتیبانی را مستقیماً به سفارش و تراکنش خود سنجاق کنید و پاسخ فوری بگیرید.",
  },
];

export type HowToStepItem = {
  step: string;
  title: string;
  description: string;
};

export const HOW_TO_BUY_STEPS: HowToStepItem[] = [
  {
    step: "قدم اول",
    title: "مقدار استارز و آیدی را وارد کنید",
    description: "تعداد استارز دلخواه (حداقل ۵۰ عدد) و آیدی تلگرام مقصد را در باکس خرید بنویسید.",
  },
  {
    step: "قدم دوم",
    title: "استعلام حساب و تایید نهایی",
    description: "اطلاعات اکانت تلگرام نمایش داده می‌شود و قیمت لحظه‌ای به تومان تایید می‌گردد.",
  },
  {
    step: "قدم سوم",
    title: "پرداخت امن و دریافت آنی",
    description:
      "پس از پرداخت از طریق درگاه بانکی زرین‌پال، استارز بلافاصله به اکانت واریز می‌شود.",
  },
];

export type ReviewItem = {
  id: string;
  authorName: string;
  telegramHandle: string;
  purchasedStars: number;
  rating: number;
  comment: string;
  dateLabel: string;
};

export const TOP_REVIEWS: ReviewItem[] = [
  {
    id: "rev-1",
    authorName: "امیرحسین مرادی",
    telegramHandle: "@amir_moradi",
    purchasedStars: 1000,
    rating: 5,
    comment:
      "کمتر از یک دقیقه بعد از پرداخت، ۱۰۰۰ استارز مستقیم روی اکانتم نشست. اینکه اسم پروفایل تلگرام رو قبل از پرداخت نشون میده خیلی خیال آدم رو راحت می‌کنه.",
    dateLabel: "۲۲ آذر ۱۴۰۴",
  },
  {
    id: "rev-2",
    authorName: "سارا کریمی",
    telegramHandle: "@sara_krm",
    purchasedStars: 500,
    rating: 5,
    comment:
      "برای ارسال گیفت تولد توی تلگرام خرید کردم. رابط کاربری فوق‌العاده تمیز و بدون دردسر، قیمتش هم از بقیه سایت‌ها منصفانه‌تر بود.",
    dateLabel: "۱۹ آذر ۱۴۰۴",
  },
  {
    id: "rev-3",
    authorName: "محمدرضا شایان",
    telegramHandle: "@shayan_dev",
    purchasedStars: 2500,
    rating: 5,
    comment:
      "به عنوان توسعه‌دهنده مینی‌اپ تلگرام همیشه از گت استارز برای تست و شارژ اکانت‌هام استفاده می‌کنم. تحویل کاملاً خودکار و پشتیبانی تیکتی عالی دارن.",
    dateLabel: "۱۵ آذر ۱۴۰۴",
  },
  {
    id: "rev-4",
    authorName: "نیلوفر احمدی",
    telegramHandle: "@niloofar_ah",
    purchasedStars: 250,
    rating: 5,
    comment:
      "اولین بار بود استارز می‌خریدم و نگران رمز اکانت بودم، ولی فقط با آیدی تلگرام بدون هیچ دسترسی اضافه‌ای انجام شد. واقعاً سریع و مطمئن!",
    dateLabel: "۱۲ آذر ۱۴۰۴",
  },
  {
    id: "rev-5",
    authorName: "علیرضا توکلی",
    telegramHandle: "@ali_tavakoli",
    purchasedStars: 1500,
    rating: 5,
    comment:
      "پرداختم وسط کار به خاطر قطعی نت بانکم معلق موند، ولی از توی پروفایل با دکمه بررسی مجدد فوری تایید شد و استارز واریز شد.",
    dateLabel: "۸ آذر ۱۴۰۴",
  },
  {
    id: "rev-6",
    authorName: "پویا فرهادی",
    telegramHandle: "@pouya_fr",
    purchasedStars: 5000,
    rating: 5,
    comment:
      "برای سفارش بالای ۵ میلیون تومان مراحل احراز کدملی خیلی سریع انجام شد و فاکتور شفاف و تمیزی داخل پروفایل برام ثبت شد.",
    dateLabel: "۳ آذر ۱۴۰۴",
  },
];

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

export const HOME_FAQS: FaqItem[] = [
  {
    id: "faq-1",
    question: "استارز تلگرام (Telegram Stars) چیست و چه کاربردی دارد؟",
    answer:
      "استارز ارز دیجیتال رسمی داخل پلتفرم تلگرام است که برای خرید خدمات دیجیتال در مینی‌اپ‌ها و ربات‌ها، ارسال هدیه (Gift)، واکنش‌های ستاره‌ای در کانال‌ها و حمایت از تولیدکنندگان محتوا استفاده می‌شود.",
  },
  {
    id: "faq-2",
    question: "آیا برای خرید استارز نیاز به رمز عبور یا دسترسی به اکانت تلگرام است؟",
    answer:
      "خیر؛ گت استارز برای تحویل استارز هیچ نیازی به شماره تلفن اکانت، کد ورود یا رمز دوم تلگرام شما ندارد و واریز صرفاً با آیدی عمومی تلگرام (@username) انجام می‌شود.",
  },
  {
    id: "faq-3",
    question: "تحویل استارز چقدر زمان می‌برد؟",
    answer:
      "در حالت عادی بلافاصله پس از تکمیل پرداخت در درگاه بانکی، سفارش وارد صف پردازش آنی شده و معمولاً در کمتر از ۲ دقیقه به حساب تلگرام مقصد واریز می‌شود.",
  },
  {
    id: "faq-4",
    question: "چرا برای خریدهای بالای ۵ میلیون تومان نام و کدملی دریافت می‌شود؟",
    answer:
      "مطابق قوانین مبارزه با پولشویی و الزامات درگاه‌های پرداخت رسمی کشور، برای تراکنش‌های با مبلغ بالاتر از ۵ میلیون تومان احراز هویت اولیه شامل نام، نام خانوادگی و کدملی الزامی است.",
  },
  {
    id: "faq-5",
    question: "اگر آیدی تلگرام را اشتباه وارد کنم چه اتفاقی می‌افتد؟",
    answer:
      "پیش از انتقال به درگاه پرداخت، سیستم ما آیدی شما را از طریق API تلگرام استعلام می‌گیرد و نام و اطلاعات حساب را به شما نمایش می‌دهد تا پیش از پرداخت از صحت مقصد مطمئن شوید.",
  },
  {
    id: "faq-6",
    question: "چطور می‌توانم وضعیت سفارش یا پرداخت ناموفق را پیگیری کنم؟",
    answer:
      "تمامی سفارش‌ها در بخش پروفایل کاربری قابل مشاهده هستند. همچنین می‌توانید در بخش پشتیبانی یک تیکت جدید بسازید و سفارش یا پرداخت موردنظر را به تیکت سنجاق کنید.",
  },
];

export type ArticleItem = {
  id: string;
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  readTime: string;
  publishedAt: string;
};

export const RECENT_ARTICLES: ArticleItem[] = [
  {
    id: "art-1",
    slug: "what-is-telegram-stars",
    category: "آموزش پایه",
    title: "استارز تلگرام چیست و چطور از آن استفاده کنیم؟",
    excerpt:
      "آشنایی کامل با واحد پول رسمی تلگرام، کاربردها در ربات‌ها و مینی‌اپ‌ها و نحوه دریافت مستقیم آن بدون محدودیت.",
    readTime: "۴ دقیقه مطالعه",
    publishedAt: "۲۴ آذر ۱۴۰۴",
  },
  {
    id: "art-2",
    slug: "send-telegram-gifts-with-stars",
    category: "راهنمای کاربردی",
    title: "نحوه ارسال هدیه (Gift) کلکسیونی با استارز در تلگرام",
    excerpt:
      "چگونه با خرید استارز هدایای جذاب تلگرام را برای دوستان خود بفرستید و آن‌ها را به NFT شبکه TON تبدیل کنید.",
    readTime: "۵ دقیقه مطالعه",
    publishedAt: "۲۱ آذر ۱۴۰۴",
  },
  {
    id: "art-3",
    slug: "channel-monetization-with-stars",
    category: "کسب‌وکار",
    title: "درآمدزایی مدیران کانال‌ها از طریق واکنش استارز",
    excerpt:
      "بررسی قابلیت Star Reactions و محتوای پولی در کانال‌های تلگرام و راه‌های افزایش تعامل کاربران.",
    readTime: "۶ دقیقه مطالعه",
    publishedAt: "۱۸ آذر ۱۴۰۴",
  },
  {
    id: "art-4",
    slug: "safe-stars-purchase-checklist",
    category: "امنیت",
    title: "چک‌لیست خرید امن استارز بدون ریسک مسدودی اکانت",
    excerpt:
      "تفاوت خرید قانونی و مستقیم با روش‌های غیررسمی و چرا نباید اطلاعات ورود اکانت خود را در اختیار کسی قرار دهید.",
    readTime: "۳ دقیقه مطالعه",
    publishedAt: "۱۴ آذر ۱۴۰۴",
  },
  {
    id: "art-5",
    slug: "telegram-mini-apps-economy",
    category: "فناوری",
    title: "اقتصاد مینی‌اپ‌های تلگرام و نقش استارز در پرداخت‌های درون‌برنامه‌ای",
    excerpt:
      "چرا توسعه‌دهندگان مینی‌اپ‌ها استارز را به عنوان درگاه پرداخت یکپارچه خود انتخاب می‌کنند؟",
    readTime: "۵ دقیقه مطالعه",
    publishedAt: "۱۰ آذر ۱۴۰۴",
  },
  {
    id: "art-6",
    slug: "telegram-premium-vs-stars",
    category: "مقایسه",
    title: "تفاوت تلگرام پرمیوم و استارز تلگرام چیست؟",
    excerpt:
      "مقایسه دقیق امکانات تلگرام پرمیوم با استارز؛ کدام‌یک برای نیازهای روزمره یا کسب‌وکار شما مناسب‌تر است؟",
    readTime: "۴ دقیقه مطالعه",
    publishedAt: "۶ آذر ۱۴۰۴",
  },
];
