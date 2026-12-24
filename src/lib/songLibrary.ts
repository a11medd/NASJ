/**
 * Comprehensive Egyptian, Arabic & English Wedding, Birthday, Graduation & Sebou Song Library
 * + Cross-Language Search (searching in Arabic finds English songs & vice versa!).
 */

import type { OccasionId } from '../liveConfig';

export type SongCategory = 'all' | 'ar' | 'birthday' | 'graduation' | 'baby_shower' | 'en';

export interface CuratedSong {
  id: string;
  titleEn: string;
  titleAr: string;
  artistEn: string;
  artistAr: string;
  lang: 'ar' | 'en';
  occasions: OccasionId[];
  searchTerm: string;
  keywords: string[];
  useBundledDefault?: boolean;
}

export const CURATED_SONGS: CuratedSong[] = [
  // ── Egyptian & Arabic Wedding / Engagement Classics & Hits ──
  {
    id: 'amr-tamally-maak',
    titleEn: 'Tamally Maak',
    titleAr: 'تملي معاك',
    artistEn: 'Amr Diab',
    artistAr: 'عمرو دياب',
    lang: 'ar',
    occasions: ['wedding', 'engagement'],
    searchTerm: 'Amr Diab Tamally Maak',
    keywords: ['tamally maak', 'amr diab', 'تملي معاك', 'عمرو دياب', 'الهضبة', 'زفاف', 'فرح', 'مصري'],
  },
  {
    id: 'amr-ya-agmal-eyoun',
    titleEn: 'Ya Agmal Eyoun',
    titleAr: 'يا أجمل عيون (برج الحوت)',
    artistEn: 'Amr Diab',
    artistAr: 'عمرو دياب',
    lang: 'ar',
    occasions: ['wedding', 'engagement'],
    searchTerm: 'Amr Diab Ya Agmal Eyoun',
    keywords: ['ya agmal eyoun', 'amr diab', 'يا اجمل عيون', 'يا أجمل عيون', 'برج الحوت', 'عمرو دياب'],
  },
  {
    id: 'amr-nour-el-ein',
    titleEn: 'Nour El Ein',
    titleAr: 'نور العين',
    artistEn: 'Amr Diab',
    artistAr: 'عمرو دياب',
    lang: 'ar',
    occasions: ['wedding', 'engagement', 'birthday'],
    searchTerm: 'Amr Diab Nour El Ein',
    keywords: ['nour el ein', 'habibi ya nour el ein', 'نور العين', 'حبيبي يا نور العين', 'عمرو دياب'],
  },
  {
    id: 'amr-el-leila-de',
    titleEn: 'El Leila De',
    titleAr: 'الليلة دي',
    artistEn: 'Amr Diab',
    artistAr: 'عمرو دياب',
    lang: 'ar',
    occasions: ['wedding', 'birthday', 'graduation'],
    searchTerm: 'Amr Diab El Leila De',
    keywords: ['el leila de', 'al leila di', 'الليلة دي', 'عمرو دياب', 'حفلة', 'فرح'],
  },
  {
    id: 'amr-we-yeh',
    titleEn: 'Wayah',
    titleAr: 'وياه',
    artistEn: 'Amr Diab',
    artistAr: 'عمرو دياب',
    lang: 'ar',
    occasions: ['wedding', 'engagement'],
    searchTerm: 'Amr Diab Wayah',
    keywords: ['wayah', 'وياه', 'عمرو دياب'],
  },
  {
    id: 'jassmi-bel-bont',
    titleEn: 'Bel Bont El Areed',
    titleAr: 'بالبنط العريض',
    artistEn: 'Hussain Al Jassmi',
    artistAr: 'حسين الجسمي',
    lang: 'ar',
    occasions: ['wedding', 'engagement', 'birthday'],
    searchTerm: 'Hussain Al Jassmi Bel Bont El Areed',
    keywords: ['bel bont el areed', 'hussain al jassmi', 'بالبنط العريض', 'حسين الجسمي', 'فرح', 'زفاف'],
  },
  {
    id: 'jassmi-boshret-kheir',
    titleEn: 'Boshret Kheir',
    titleAr: 'بشرة خير',
    artistEn: 'Hussain Al Jassmi',
    artistAr: 'حسين الجسمي',
    lang: 'ar',
    occasions: ['wedding', 'graduation', 'custom'],
    searchTerm: 'Hussain Al Jassmi Boshret Kheir',
    keywords: ['boshret kheir', 'بشرة خير', 'حسين الجسمي', 'مصري'],
  },
  {
    id: 'hamaki-ahla-haga',
    titleEn: 'Ahla Haga Feeki',
    titleAr: 'أحلى حاجة فيكي',
    artistEn: 'Mohamed Hamaki',
    artistAr: 'محمد حماقي',
    lang: 'ar',
    occasions: ['wedding', 'engagement'],
    searchTerm: 'Mohamed Hamaki Ahla Haga Feeki',
    keywords: ['ahla haga feeki', 'hamaki', 'mohamed hamaki', 'احلى حاجة فيكي', 'أحلى حاجة فيكي', 'حماقي', 'محمد حماقي'],
  },
  {
    id: 'hamaki-min-el-bidayah',
    titleEn: 'Adrenalina',
    titleAr: 'أدرينالين',
    artistEn: 'Mohamed Hamaki',
    artistAr: 'محمد حماقي',
    lang: 'ar',
    occasions: ['wedding', 'engagement', 'birthday'],
    searchTerm: 'Mohamed Hamaki Adrenalina',
    keywords: ['adrenalina', 'ادرينالين', 'أدرينالين', 'حماقي', 'محمد حماقي'],
  },
  {
    id: 'hamaki-ya-sttar',
    titleEn: 'Ya Sattar',
    titleAr: 'يا ستار',
    artistEn: 'Mohamed Hamaki',
    artistAr: 'محمد حماقي',
    lang: 'ar',
    occasions: ['wedding', 'engagement'],
    searchTerm: 'Mohamed Hamaki Ya Sattar',
    keywords: ['ya sattar', 'يا ستار', 'حماقي', 'محمد حماقي'],
  },
  {
    id: 'tamer-kol-mara',
    titleEn: 'Kol Mara',
    titleAr: 'كل مرة',
    artistEn: 'Tamer Hosny',
    artistAr: 'تامر حسني',
    lang: 'ar',
    occasions: ['wedding', 'engagement'],
    searchTerm: 'Tamer Hosny Kol Mara',
    keywords: ['kol mara', 'tamer hosny', 'كل مرة', 'تامر حسني'],
  },
  {
    id: 'tamer-helw-el-makan',
    titleEn: 'Helw El Makan',
    titleAr: 'حلو المكان',
    artistEn: 'Tamer Hosny',
    artistAr: 'تامر حسني',
    lang: 'ar',
    occasions: ['wedding', 'birthday', 'graduation'],
    searchTerm: 'Tamer Hosny Helw El Makan',
    keywords: ['helw el makan', 'حلو المكان', 'تامر حسني', 'تخرج', 'عيد ميلاد'],
  },
  {
    id: 'tamer-kefayak-azar',
    titleEn: 'Nour Einy',
    titleAr: 'نور عيني',
    artistEn: 'Tamer Hosny',
    artistAr: 'تامر حسني',
    lang: 'ar',
    occasions: ['wedding', 'engagement'],
    searchTerm: 'Tamer Hosny Nour Einy',
    keywords: ['nour einy', 'نور عيني', 'تامر حسني'],
  },
  {
    id: 'ahmed-saad-el-youm-el-helw',
    titleEn: 'El Youm El Helw Dah',
    titleAr: 'اليوم الحلو ده',
    artistEn: 'Ahmed Saad',
    artistAr: 'أحمد سعد',
    lang: 'ar',
    occasions: ['wedding', 'birthday', 'graduation', 'engagement'],
    searchTerm: 'Ahmed Saad El Youm El Helw Dah',
    keywords: ['el youm el helw dah', 'ahmed saad', 'اليوم الحلو ده', 'احمد سعد', 'أحمد سعد', 'فرح', 'عيد ميلاد', 'تخرج'],
  },
  {
    id: 'ahmed-saad-wasa3',
    titleEn: 'Wasa3 Wasa3',
    titleAr: 'وسع وسع',
    artistEn: 'Ahmed Saad',
    artistAr: 'أحمد سعد',
    lang: 'ar',
    occasions: ['wedding', 'graduation', 'birthday'],
    searchTerm: 'Ahmed Saad Wasa3',
    keywords: ['wasa3', 'وسع وسع', 'احمد سعد', 'أحمد سعد', 'تخرج'],
  },
  {
    id: 'ahmed-saad-ekhtiyaraty',
    titleEn: 'Ekhtiyaraty',
    titleAr: 'اختياراتي مدمرة حياتي',
    artistEn: 'Ahmed Saad',
    artistAr: 'أحمد سعد',
    lang: 'ar',
    occasions: ['birthday', 'graduation', 'custom'],
    searchTerm: 'Ahmed Saad Ekhtiyaraty',
    keywords: ['ekhtiyaraty', 'اختياراتي', 'احمد سعد', 'أحمد سعد'],
  },
  {
    id: 'tamer-ashour-helwa-el-bidayat',
    titleEn: 'Helwa El Bidayat',
    titleAr: 'حلوة البدايات',
    artistEn: 'Tamer Ashour',
    artistAr: 'تامر عاشور',
    lang: 'ar',
    occasions: ['wedding', 'engagement'],
    searchTerm: 'Tamer Ashour',
    keywords: ['tamer ashour', 'تامر عاشور', 'حلوة البدايات', 'بيت كبير'],
  },
  {
    id: 'ramy-sabry-hayaty-mesh-tamam',
    titleEn: 'Khatir',
    titleAr: 'خطير / غالي',
    artistEn: 'Ramy Sabry',
    artistAr: 'رامي صبري',
    lang: 'ar',
    occasions: ['wedding', 'engagement'],
    searchTerm: 'Ramy Sabry',
    keywords: ['ramy sabry', 'رامي صبري', 'خطير', 'غالي', 'يمكن خير'],
  },
  {
    id: 'ramy-gamal-saqf',
    titleEn: 'Saqf',
    titleAr: 'سقف',
    artistEn: 'Ramy Gamal',
    artistAr: 'رامي جمال',
    lang: 'ar',
    occasions: ['wedding', 'graduation', 'birthday'],
    searchTerm: 'Ramy Gamal Saqf',
    keywords: ['ramy gamal', 'saqf', 'سقف', 'رامي جمال'],
  },
  {
    id: 'sherine-mashaer',
    titleEn: 'Mashaer',
    titleAr: 'مشاعر',
    artistEn: 'Sherine',
    artistAr: 'شيرين',
    lang: 'ar',
    occasions: ['wedding', 'engagement'],
    searchTerm: 'Sherine Mashaer',
    keywords: ['mashaer', 'sherine', 'مشاعر', 'شيرين', 'شيرين عبد الوهاب'],
  },
  {
    id: 'sherine-hobbo-ganna',
    titleEn: 'Hobbo Ganna',
    titleAr: 'حبه جنة',
    artistEn: 'Sherine',
    artistAr: 'شيرين',
    lang: 'ar',
    occasions: ['wedding', 'engagement'],
    searchTerm: 'Sherine Hobbo Ganna',
    keywords: ['hobbo ganna', 'حبه جنة', 'شيرين'],
  },
  {
    id: 'elissa-agmal-ehsas',
    titleEn: 'Agmal Ehsas',
    titleAr: 'أجمل إحساس',
    artistEn: 'Elissa',
    artistAr: 'إليسا',
    lang: 'ar',
    occasions: ['wedding', 'engagement'],
    searchTerm: 'Elissa Agmal Ehsas',
    keywords: ['agmal ehsas', 'elissa', 'اجمل احساس', 'أجمل إحساس', 'اليسا', 'إليسا'],
  },
  {
    id: 'elissa-ayami-beek',
    titleEn: 'Ayami Beek',
    titleAr: 'أيامي بيك',
    artistEn: 'Elissa',
    artistAr: 'إليسا',
    lang: 'ar',
    occasions: ['wedding', 'engagement'],
    searchTerm: 'Elissa Ayami Beek',
    keywords: ['ayami beek', 'ايامي بيك', 'أيامي بيك', 'إليسا'],
  },
  {
    id: 'nancy-ehsas-gedid',
    titleEn: 'Ehsas Gedid',
    titleAr: 'إحساس جديد',
    artistEn: 'Nancy Ajram',
    artistAr: 'نانسي عجرم',
    lang: 'ar',
    occasions: ['wedding', 'engagement'],
    searchTerm: 'Nancy Ajram Ehsas Gedid',
    keywords: ['ehsas gedid', 'nancy ajram', 'احساس جديد', 'إحساس جديد', 'نانسي عجرم'],
  },
  {
    id: 'nancy-loun-oyounak',
    titleEn: 'Lawn Oyounak',
    titleAr: 'لون عيونك',
    artistEn: 'Nancy Ajram',
    artistAr: 'نانسي عجرم',
    lang: 'ar',
    occasions: ['wedding', 'engagement'],
    searchTerm: 'Nancy Ajram Lawn Oyounak',
    keywords: ['lawn oyounak', 'لون عيونك', 'نانسي عجرم'],
  },
  {
    id: 'abu-3-daqat',
    titleEn: '3 Daqat',
    titleAr: '٣ دقات',
    artistEn: 'Abu & Yousra',
    artistAr: 'أبو ويسرا',
    lang: 'ar',
    occasions: ['wedding', 'engagement', 'birthday'],
    searchTerm: 'Abu 3 Daqat',
    keywords: ['3 daqat', 'talat daqat', 'ابو', 'أبو', 'يسرا', '٣ دقات', 'تلات دقات'],
  },
  {
    id: 'esseily-farha',
    titleEn: 'Farha',
    titleAr: 'فرحة',
    artistEn: 'Mahmoud El Esseily',
    artistAr: 'محمود العسيلي',
    lang: 'ar',
    occasions: ['wedding', 'engagement'],
    searchTerm: 'Mahmoud El Esseily Farha',
    keywords: ['farha', 'mahmoud el esseily', 'فرحة', 'العسيلي', 'محمود العسيلي', 'طلة'],
  },
  {
    id: 'bahaa-sultan-taala',
    titleEn: 'Taala Adalaak',
    titleAr: 'تعالى أدلعك',
    artistEn: 'Bahaa Sultan',
    artistAr: 'بهاء سلطان',
    lang: 'ar',
    occasions: ['wedding', 'engagement', 'birthday'],
    searchTerm: 'Bahaa Sultan Taala Adalaak',
    keywords: ['bahaa sultan', 'taala adalaak', 'تعالى ادلعك', 'تعالى أدلعك', 'بهاء سلطان'],
  },
  {
    id: 'mounir-el-leila-ya-samra',
    titleEn: 'El Leila Ya Samra',
    titleAr: 'الليلة يا سمرا',
    artistEn: 'Mohamed Mounir',
    artistAr: 'محمد منير',
    lang: 'ar',
    occasions: ['wedding', 'custom', 'birthday'],
    searchTerm: 'Mohamed Mounir El Leila Ya Samra',
    keywords: ['mohamed mounir', 'el leila ya samra', 'محمد منير', 'الكينج', 'الليلة يا سمرا'],
  },
  {
    id: 'hakim-el-salamo-aleikom',
    titleEn: 'Halawet Rouh',
    titleAr: 'حلاوة روح / السلام عليكم',
    artistEn: 'Hakim',
    artistAr: 'حكيم',
    lang: 'ar',
    occasions: ['wedding', 'birthday'],
    searchTerm: 'Hakim Halawet Rouh',
    keywords: ['hakim', 'حكيم', 'شعبي', 'فرح', 'حلاوة روح', 'السلام عليكم'],
  },
  {
    id: 'wael-el-gharam',
    titleEn: 'El Gharam El Mostaheel',
    titleAr: 'الغرام المستحيل',
    artistEn: 'Wael Kfoury',
    artistAr: 'وائل كفوري',
    lang: 'ar',
    occasions: ['wedding', 'engagement'],
    searchTerm: 'Wael Kfoury El Gharam El Mostaheel',
    keywords: ['el gharam', 'wael kfoury', 'الغرام المستحيل', 'وائل كفوري'],
  },
  {
    id: 'assala-bint-akaber',
    titleEn: 'Shokran',
    titleAr: 'شكرًا / بنت أكابر',
    artistEn: 'Assala',
    artistAr: 'أصالة',
    lang: 'ar',
    occasions: ['wedding', 'engagement'],
    searchTerm: 'Assala Shokran',
    keywords: ['assala', 'اصاله', 'أصالة', 'شكرا', 'بنت اكابر'],
  },
  {
    id: 'angham-sيدي-وصالك',
    titleEn: 'Sidi Wesalak',
    titleAr: 'سيدي وصالك',
    artistEn: 'Angham',
    artistAr: 'أنغام',
    lang: 'ar',
    occasions: ['wedding', 'engagement'],
    searchTerm: 'Angham Sidi Wesalak',
    keywords: ['angham', 'انغام', 'أنغام', 'سيدي وصالك', 'حالة خاصة جدا'],
  },
  {
    id: 'kadim-qooli-oheboka',
    titleEn: 'Qooli Oheboka',
    titleAr: 'قولي أحبك',
    artistEn: 'Kadim Al Sahir',
    artistAr: 'كاظم الساهر',
    lang: 'ar',
    occasions: ['wedding', 'engagement', 'custom'],
    searchTerm: 'Kadim Al Sahir Qooli Oheboka',
    keywords: ['kadim al sahir', 'كاظم الساهر', 'قولي احبك', 'قولي أحبك'],
  },
  {
    id: 'ruby-heta-tanya',
    titleEn: 'Heta Tanya',
    titleAr: 'حتة تانية',
    artistEn: 'Ruby',
    artistAr: 'روبي',
    lang: 'ar',
    occasions: ['wedding', 'birthday'],
    searchTerm: 'Ruby Heta Tanya',
    keywords: ['ruby', 'روبي', 'حتة تانية', 'ليه بيداري'],
  },

  // ── Katb Ketab & Islamic Wedding Nasheeds ──
  {
    id: 'maher-baraka',
    titleEn: 'Baraka Allahu Lakuma',
    titleAr: 'بارك الله لكما',
    artistEn: 'Maher Zain',
    artistAr: 'ماهر زين',
    lang: 'ar',
    occasions: ['katb_ketab', 'wedding'],
    searchTerm: 'Maher Zain Baraka Allahu Lakuma',
    keywords: ['baraka allahu lakuma', 'maher zain', 'بارك الله لكما', 'ماهر زين', 'كتب كتاب', 'عقد قران', 'زفاف', 'انشودة'],
  },
  {
    id: 'maher-for-the-rest',
    titleEn: 'For The Rest Of My Life',
    titleAr: 'طول عمري (For The Rest Of My Life)',
    artistEn: 'Maher Zain',
    artistAr: 'ماهر زين',
    lang: 'ar',
    occasions: ['katb_ketab', 'wedding', 'engagement'],
    searchTerm: 'Maher Zain For The Rest Of My Life',
    keywords: ['for the rest of my life', 'maher zain', 'ماهر زين', 'كتب كتاب', 'عقد قران'],
  },
  {
    id: 'sami-yusuf-hasbi',
    titleEn: 'Ya Nabi Salam Alayka',
    titleAr: 'يا نبي سلام عليك',
    artistEn: 'Maher Zain',
    artistAr: 'ماهر زين',
    lang: 'ar',
    occasions: ['katb_ketab'],
    searchTerm: 'Maher Zain Ya Nabi Salam Alayka',
    keywords: ['ya nabi', 'يا نبي سلام عليك', 'ماهر زين', 'عقد قران', 'كتب كتاب'],
  },
  {
    id: 'mishary-alf-mabrouk',
    titleEn: 'Mustafa',
    titleAr: 'مصطفى مصطفى',
    artistEn: 'Mishary Rashid Alafasy',
    artistAr: 'مشاري راشد العفاسي',
    lang: 'ar',
    occasions: ['katb_ketab'],
    searchTerm: 'Mishary Rashid Alafasy Mustafa',
    keywords: ['mishary', 'alafasy', 'مشاري العفاسي', 'العفاسي', 'مصطفى', 'كتب كتاب'],
  },

  // ── Birthday Songs (Egyptian, Arabic & English) ──
  {
    id: 'walid-enzel-ya-gamil',
    titleEn: 'Enzel Ya Gamil',
    titleAr: 'انزل يا جميل في الساحة',
    artistEn: 'Walid Toufic',
    artistAr: 'وليد توفيق',
    lang: 'ar',
    occasions: ['birthday'],
    searchTerm: 'Walid Toufic Enzel Ya Gamil',
    keywords: ['enzel ya gamil', 'walid toufic', 'انزل يا جميل', 'وليد توفيق', 'عيد ميلاد', 'سنة حلوة', 'birthday'],
  },
  {
    id: 'abdel-halim-wahyat-albi',
    titleEn: 'Wahyat Albi We Afraho',
    titleAr: 'وحياة قلبي وأفراحه',
    artistEn: 'Abdel Halim Hafez',
    artistAr: 'عبد الحليم حافظ',
    lang: 'ar',
    occasions: ['graduation', 'birthday'],
    searchTerm: 'Abdel Halim Hafez Wahyat Albi',
    keywords: ['wahyat albi', 'abdel halim', 'عبد الحليم حافظ', 'وحياة قلبي', 'نجاح', 'تخرج', 'عيد ميلاد'],
  },
  {
    id: 'abdul-majeed-ghano-le-habibi',
    titleEn: 'Ghano Le Habibi',
    titleAr: 'غنوا لحبيبي',
    artistEn: 'Abdul Majeed Abdullah',
    artistAr: 'عبد المجيد عبد الله',
    lang: 'ar',
    occasions: ['birthday'],
    searchTerm: 'Abdul Majeed Abdullah Ghano Le Habibi',
    keywords: ['ghano le habibi', 'abdul majeed', 'غنوا لحبيبي', 'عبد المجيد عبد الله', 'عيد ميلاد', 'birthday'],
  },
  {
    id: 'nancy-eid-milad',
    titleEn: 'Sana Helwa Ya Gamil',
    titleAr: 'سنة حلوة يا جميل (عيد ميلاد)',
    artistEn: 'Nancy Ajram',
    artistAr: 'نانسي عجرم',
    lang: 'ar',
    occasions: ['birthday'],
    searchTerm: 'Nancy Ajram Eid Milad',
    keywords: ['sana helwa', 'eid milad', 'سنة حلوة يا جميل', 'عيد ميلاد', 'نانسي عجرم', 'birthday'],
  },
  {
    id: 'tamer-kol-sana-wenta-tayeb',
    titleEn: 'Kol Sana Wenta Tayeb',
    titleAr: 'كل سنة وأنت طيب',
    artistEn: 'Tamer Hosny',
    artistAr: 'تامر حسني',
    lang: 'ar',
    occasions: ['birthday'],
    searchTerm: 'Tamer Hosny Kol Sana Wenta Tayeb',
    keywords: ['kol sana wenta tayeb', 'كل سنة وانت طيب', 'كل سنة وأنت طيب', 'تامر حسني', 'عيد ميلاد', 'birthday'],
  },
  {
    id: 'stevie-happy-birthday',
    titleEn: 'Happy Birthday',
    titleAr: 'هابي بيرث داي',
    artistEn: 'Stevie Wonder',
    artistAr: 'ستيفي وندر',
    lang: 'en',
    occasions: ['birthday'],
    searchTerm: 'Stevie Wonder Happy Birthday',
    keywords: ['happy birthday', 'stevie wonder', 'عيد ميلاد', 'هابي بيرثداي', 'سنة حلوة'],
  },
  {
    id: 'katy-birthday',
    titleEn: 'Birthday',
    titleAr: 'بيرث داي',
    artistEn: 'Katy Perry',
    artistAr: 'كاتي بيري',
    lang: 'en',
    occasions: ['birthday'],
    searchTerm: 'Katy Perry Birthday',
    keywords: ['birthday', 'katy perry', 'عيد ميلاد', 'كاتي بيري'],
  },
  {
    id: 'kool-celebration',
    titleEn: 'Celebration',
    titleAr: 'سيليبريشن (احتفال)',
    artistEn: 'Kool & The Gang',
    artistAr: 'كول آند ذا جانج',
    lang: 'en',
    occasions: ['birthday', 'graduation', 'custom'],
    searchTerm: 'Kool and the Gang Celebration',
    keywords: ['celebration', 'kool', 'احتفال', 'عيد ميلاد', 'تخرج'],
  },

  // ── Baby Shower & Egyptian Sebou Songs ──
  {
    id: 'shadia-halaatak',
    titleEn: 'Halaatak Bergalatak (Sebou)',
    titleAr: 'حلقاتك برجالاتك (أغنية السبوع)',
    artistEn: 'Shadia',
    artistAr: 'شادية',
    lang: 'ar',
    occasions: ['baby_shower'],
    searchTerm: 'Shadia Halaatak',
    keywords: ['halaatak', 'shadia', 'حلقاتك برجالاتك', 'شادية', 'سبوع', 'مولود', 'baby shower'],
  },
  {
    id: 'nancy-ya-banat',
    titleEn: 'Ya Banat',
    titleAr: 'يا بنات',
    artistEn: 'Nancy Ajram',
    artistAr: 'نانسي عجرم',
    lang: 'ar',
    occasions: ['baby_shower', 'birthday'],
    searchTerm: 'Nancy Ajram Ya Banat',
    keywords: ['ya banat', 'nancy ajram', 'يا بنات', 'نانسي', 'سبوع', 'مولود', 'عيد ميلاد'],
  },
  {
    id: 'nancy-shater',
    titleEn: 'Shater Shater',
    titleAr: 'شاطر شاطر',
    artistEn: 'Nancy Ajram',
    artistAr: 'نانسي عجرم',
    lang: 'ar',
    occasions: ['baby_shower', 'birthday'],
    searchTerm: 'Nancy Ajram Shater',
    keywords: ['shater', 'شاطر شاطر', 'نانسي عجرم', 'اطفال', 'سبوع', 'عيد ميلاد'],
  },
  {
    id: 'stevie-isnt-she-lovely',
    titleEn: "Isn't She Lovely",
    titleAr: 'إزنت شي لافلي',
    artistEn: 'Stevie Wonder',
    artistAr: 'ستيفي وندر',
    lang: 'en',
    occasions: ['baby_shower'],
    searchTerm: 'Stevie Wonder Isnt She Lovely',
    keywords: ['isnt she lovely', 'stevie wonder', 'مولود', 'سبوع', 'بيبي', 'baby'],
  },

  // ── Graduation & English Classics ──
  {
    id: 'sia-unstoppable',
    titleEn: 'Unstoppable',
    titleAr: 'أنستوبابل',
    artistEn: 'Sia',
    artistAr: 'سيا',
    lang: 'en',
    occasions: ['graduation', 'custom'],
    searchTerm: 'Sia Unstoppable',
    keywords: ['unstoppable', 'sia', 'سيا', 'تخرج', 'نجاح', 'انستوبابل'],
  },
  {
    id: 'queen-champions',
    titleEn: 'We Are The Champions',
    titleAr: 'وي آر ذا شامبيونز',
    artistEn: 'Queen',
    artistAr: 'كوين',
    lang: 'en',
    occasions: ['graduation'],
    searchTerm: 'Queen We Are The Champions',
    keywords: ['we are the champions', 'queen', 'كوين', 'تخرج', 'نجاح'],
  },
  {
    id: 'pharrell-happy',
    titleEn: 'Happy',
    titleAr: 'هابي',
    artistEn: 'Pharrell Williams',
    artistAr: 'فاريل ويليامز',
    lang: 'en',
    occasions: ['graduation', 'birthday', 'custom'],
    searchTerm: 'Pharrell Williams Happy',
    keywords: ['happy', 'pharrell', 'تخرج', 'عيد ميلاد', 'سعادة'],
  },
  {
    id: 'ed-perfect',
    titleEn: 'Perfect',
    titleAr: 'بيرفكت',
    artistEn: 'Ed Sheeran',
    artistAr: 'إيد شيران',
    lang: 'en',
    occasions: ['wedding', 'engagement'],
    searchTerm: 'Ed Sheeran Perfect',
    keywords: ['perfect', 'ed sheeran', 'بيرفكت', 'ايد شيران', 'إيد شيران', 'زفاف', 'فرح', 'wedding'],
    useBundledDefault: true,
  },
  {
    id: 'john-all-of-me',
    titleEn: 'All of Me',
    titleAr: 'أول أوف مي',
    artistEn: 'John Legend',
    artistAr: 'جون ليجند',
    lang: 'en',
    occasions: ['wedding', 'engagement'],
    searchTerm: 'John Legend All of Me',
    keywords: ['all of me', 'john legend', 'اول اوف مي', 'أول أوف مي', 'جون ليجند', 'خطوبة', 'رومانسية'],
  },
  {
    id: 'perri-thousand-years',
    titleEn: 'A Thousand Years',
    titleAr: 'ألف سنة',
    artistEn: 'Christina Perri',
    artistAr: 'كريستينا بيري',
    lang: 'en',
    occasions: ['wedding', 'engagement', 'custom'],
    searchTerm: 'Christina Perri A Thousand Years',
    keywords: ['thousand years', 'christina perri', 'الف سنة', 'ألف سنة', 'كريستينا بيري', 'بيانو'],
  },
  {
    id: 'bruno-marry-you',
    titleEn: 'Marry You',
    titleAr: 'ماري يو',
    artistEn: 'Bruno Mars',
    artistAr: 'برونو مارس',
    lang: 'en',
    occasions: ['wedding', 'engagement'],
    searchTerm: 'Bruno Mars Marry You',
    keywords: ['marry you', 'bruno mars', 'ماري يو', 'برونو مارس', 'زواج'],
  },
  {
    id: 'elvis-cant-help',
    titleEn: "Can't Help Falling in Love",
    titleAr: 'كانت هيلب فولينج إن لاف',
    artistEn: 'Elvis Presley',
    artistAr: 'إلفيس بريسلي',
    lang: 'en',
    occasions: ['wedding', 'engagement', 'custom'],
    searchTerm: 'Elvis Presley Cant Help Falling in Love',
    keywords: ['falling in love', 'elvis', 'الفيس', 'إلفيس', 'كلاسيك', 'حب'],
  },
  {
    id: 'calum-you-are-the-reason',
    titleEn: 'You Are The Reason',
    titleAr: 'يو آر ذا ريزون',
    artistEn: 'Calum Scott',
    artistAr: 'كالوم سكوت',
    lang: 'en',
    occasions: ['wedding', 'engagement'],
    searchTerm: 'Calum Scott You Are The Reason',
    keywords: ['you are the reason', 'calum scott', 'كالوم سكوت', 'يو ار ذا ريزون'],
  },
  {
    id: 'piano-guys-thousand',
    titleEn: 'A Thousand Years (Piano)',
    titleAr: 'ألف سنة (بيانو هادئ)',
    artistEn: 'The Piano Guys',
    artistAr: 'ذا بيانو جايز',
    lang: 'en',
    occasions: ['custom', 'wedding', 'baby_shower'],
    searchTerm: 'The Piano Guys A Thousand Years',
    keywords: ['piano', 'instrumental', 'بيانو', 'موسيقى هادئة', 'حفل'],
  },
];

// Normalize Arabic diacritics/hamzas for accurate matching
function normalizeArabic(s: string): string {
  return s
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim();
}

// Common bilingual artist/song phrase bridges (Arabic <-> English)
const CROSS_LANG_BRIDGES: Array<[string, string]> = [
  ['عمرو دياب', 'amr diab'],
  ['تامر حسني', 'tamer hosny'],
  ['تامر عاشور', 'tamer ashour'],
  ['محمد حماقي', 'mohamed hamaki'],
  ['حماقي', 'hamaki'],
  ['حسين الجسمي', 'hussain al jassmi'],
  ['الجسمي', 'jassmi'],
  ['شيرين', 'sherine'],
  ['اليسا', 'elissa'],
  ['نانسي عجرم', 'nancy ajram'],
  ['نانسي', 'nancy'],
  ['ماهر زين', 'maher zain'],
  ['وائل كفوري', 'wael kfoury'],
  ['كاظم الساهر', 'kadim al sahir'],
  ['اصاله', 'assala'],
  ['انغام', 'angham'],
  ['محمد منير', 'mohamed mounir'],
  ['ويجز', 'wegz'],
  ['بهاء سلطان', 'bahaa sultan'],
  ['احمد سعد', 'ahmed saad'],
  ['رامي صبري', 'ramy sabry'],
  ['رامي جمال', 'ramy gamal'],
  ['محمود العسيلي', 'mahmoud el esseily'],
  ['العسيلي', 'esseily'],
  ['حكيم', 'hakim'],
  ['روبي', 'ruby'],
  ['شادية', 'shadia'],
  ['عبد الحليم حافظ', 'abdel halim hafez'],
  ['وليد توفيق', 'walid toufic'],
  ['عبد المجيد عبد الله', 'abdul majeed abdullah'],
  ['مشاري العفاسي', 'mishary rashid alafasy'],
  ['ابو', 'abu'],
  ['ايد شيران', 'ed sheeran'],
  ['بيرفكت', 'perfect'],
  ['جون ليجند', 'john legend'],
  ['اول اوف مي', 'all of me'],
  ['كريستينا بيري', 'christina perri'],
  ['الف سنة', 'a thousand years'],
  ['برونو مارس', 'bruno mars'],
  ['سيا', 'sia'],
  ['ستيفي وندر', 'stevie wonder'],
  ['كاتي بيري', 'katy perry'],
  ['كوين', 'queen'],
  ['بيلي ايليش', 'billie eilish'],
  ['تايلور سويفت', 'taylor swift'],
  ['اديل', 'adele'],
  ['ذا ويكند', 'the weeknd'],
  ['عيد ميلاد', 'happy birthday'],
  ['سنة حلوة', 'happy birthday'],
  ['تخرج', 'graduation'],
  ['سبوع', 'baby shower'],
  ['مولود', 'baby'],
  ['زفاف', 'wedding'],
  ['خطوبة', 'engagement'],
  ['كتب كتاب', 'baraka allahu lakuma'],
  ['بارك الله لكما', 'baraka allahu lakuma'],
  ['تملي معاك', 'tamally maak'],
  ['بالبنط العريض', 'bel bont el areed'],
  ['احلى حاجة فيكي', 'ahla haga feeki'],
  ['اليوم الحلو ده', 'el youm el helw dah'],
  ['انزل يا جميل', 'enzel ya gamil'],
  ['حلقاتك برجالاتك', 'halaatak'],
];

const AR_TO_LATIN: Record<string, string> = {
  ا: 'a', ب: 'b', ت: 't', ث: 'th', ج: 'g', ح: 'h', خ: 'kh', د: 'd', ذ: 'z',
  ر: 'r', ز: 'z', س: 's', ش: 'sh', ص: 's', ض: 'd', ط: 't', ظ: 'z', ع: 'a',
  غ: 'gh', ف: 'f', ق: 'q', ك: 'k', ل: 'l', م: 'm', ن: 'n', ه: 'h', و: 'o', ي: 'i',
};

function expandCrossLangTerms(rawQuery: string): string[] {
  const norm = normalizeArabic(rawQuery);
  const terms = new Set<string>([rawQuery.trim()]);

  for (const [arPhrase, enPhrase] of CROSS_LANG_BRIDGES) {
    const normAr = normalizeArabic(arPhrase);
    if (norm.includes(normAr)) {
      terms.add(norm.replace(normAr, enPhrase).trim());
      terms.add(enPhrase);
    } else if (norm.includes(enPhrase)) {
      terms.add(norm.replace(enPhrase, arPhrase).trim());
      terms.add(arPhrase);
    }
  }

  if (/[\u0600-\u06FF]/.test(norm) && terms.size === 1) {
    const latin = norm
      .split('')
      .map((ch) => AR_TO_LATIN[ch] ?? ch)
      .join('');
    if (latin && latin !== norm) terms.add(latin);
  }

  return Array.from(terms).filter(Boolean).slice(0, 3);
}

export interface SongResultItem {
  id: string;
  trackName: string;
  artistName: string;
  artworkUrl?: string;
  previewUrl: string;
  isBundledDefault?: boolean;
  langHint?: 'ar' | 'en';
}

export function matchCuratedSongs(query: string, category: SongCategory = 'all'): CuratedSong[] {
  const base = CURATED_SONGS.filter((s) => {
    if (category === 'all') return true;
    if (category === 'ar') return s.lang === 'ar';
    if (category === 'en') return s.lang === 'en';
    return s.occasions.includes(category);
  });

  const q = normalizeArabic(query);
  if (!q) return base;
  const expanded = expandCrossLangTerms(query).map(normalizeArabic);

  return base.filter((song) => {
    const haystack = normalizeArabic(
      [song.titleEn, song.titleAr, song.artistEn, song.artistAr, ...song.keywords].join(' '),
    );
    return expanded.some((term) => term && haystack.includes(term));
  });
}

export async function fetchPreviewForCuratedSong(song: CuratedSong): Promise<string> {
  if (song.useBundledDefault) return '';
  try {
    const country = song.lang === 'ar' ? 'EG' : 'US';
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(song.searchTerm)}&country=${country}&media=music&entity=song&limit=3`,
    );
    if (!res.ok) return '';
    const data = (await res.json()) as { results?: Array<{ previewUrl?: string }> };
    return data.results?.find((r) => Boolean(r.previewUrl))?.previewUrl || '';
  } catch {
    return '';
  }
}

export async function searchBilingualSongs(
  query: string,
  category: SongCategory = 'all',
): Promise<SongResultItem[]> {
  const terms = expandCrossLangTerms(query);
  const countries = category === 'ar' ? ['EG'] : category === 'en' ? ['US'] : ['EG', 'US'];

  const requests: Array<
    Promise<Array<{ trackId: number; trackName: string; artistName: string; artworkUrl60?: string; previewUrl?: string }>>
  > = [];
  for (const term of terms.slice(0, 2)) {
    for (const country of countries) {
      requests.push(
        fetch(
          `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&country=${country}&media=music&entity=song&limit=6`,
        )
          .then((r) => (r.ok ? r.json() : { results: [] }))
          .then(
            (d: {
              results?: Array<{ trackId: number; trackName: string; artistName: string; artworkUrl60?: string; previewUrl?: string }>;
            }) => d.results || [],
          )
          .catch(() => []),
      );
    }
  }

  const batches = await Promise.all(requests);
  const seen = new Set<string>();
  const merged: SongResultItem[] = [];

  for (const list of batches) {
    for (const item of list) {
      if (!item.previewUrl) continue;
      const key = `${item.trackName.toLowerCase()}::${item.artistName.toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push({
        id: String(item.trackId),
        trackName: item.trackName,
        artistName: item.artistName,
        artworkUrl: item.artworkUrl60,
        previewUrl: item.previewUrl,
      });
    }
  }

  return merged.slice(0, 12);
}
