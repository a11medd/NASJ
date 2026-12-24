import type { LocalizedText, OccasionId } from '../liveConfig';

/**
 * Full 7-language (en, ar, fr, de, es, tr, it) invitation translations so
 * choosing ANY language translates 100% of every occasion's invitation texts.
 */

export interface OccasionFullTranslations {
  heroKicker: LocalizedText;
  envelopeHeroFormal: LocalizedText;
  envelopeHeroScript: LocalizedText;
  inviteTitle: LocalizedText;
  inviteSalutation: LocalizedText;
  inviteMessage: LocalizedText;
  countdownKicker: LocalizedText;
  countdownTitle: LocalizedText;
  countdownSubtitle: LocalizedText;
  scheduleTitle: LocalizedText;
  venueTitle: LocalizedText;
  venueName: LocalizedText;
  momentsTitle: LocalizedText;
  momentsSubtitle: LocalizedText;
  gratitudeTitle: LocalizedText;
  gratitudeText: LocalizedText;
  rsvpMessage: LocalizedText;
  scheduleItems: Array<{ meridiem: LocalizedText; title: LocalizedText; note: LocalizedText }>;
  momentItems: Array<{
    title: LocalizedText;
    text: LocalizedText;
    dressCode?: Array<{ text: LocalizedText; swatches: LocalizedText[] }>;
  }>;
  monthYear: LocalizedText;
  displayDate: LocalizedText;
  venueDate: LocalizedText;
  displayTime: LocalizedText;
}

export const COMMON_INVITE_LOC = {
  envelopeCta: {
    en: 'Tap to Open',
    ar: 'اضغط لفتح الدعوة',
    fr: 'Appuyer pour ouvrir',
    de: 'Zum Öffnen tippen',
    es: 'Toca para abrir',
    tr: 'Açmak için dokunun',
    it: 'Tocca per aprire',
  },
  calendarTitle: {
    en: 'Save The Date',
    ar: 'احفظوا التاريخ',
    fr: 'Réservez la Date',
    de: 'Termin merken',
    es: 'Reserva la Fecha',
    tr: 'Tarihi Kaydedin',
    it: 'Salva la Data',
  },
  calendarAddBtn: {
    en: 'Add to Calendar',
    ar: 'أضف إلى التقويم',
    fr: 'Ajouter au calendrier',
    de: 'Zum Kalender hinzufügen',
    es: 'Añadir al calendario',
    tr: 'Takvime Ekle',
    it: 'Aggiungi al calendario',
  },
  scheduleKicker: {
    en: 'Schedule',
    ar: 'البرنامج',
    fr: 'Programme',
    de: 'Zeitplan',
    es: 'Programa',
    tr: 'Program',
    it: 'Programma',
  },
  venueKicker: {
    en: 'Location',
    ar: 'الموقع',
    fr: 'Lieu',
    de: 'Ort',
    es: 'Ubicación',
    tr: 'Konum',
    it: 'Luogo',
  },
  venueButton: {
    en: 'Venue Location',
    ar: 'موقع القاعة',
    fr: 'Voir sur la carte',
    de: 'Standort öffnen',
    es: 'Ver ubicación',
    tr: 'Konumu Gör',
    it: 'Apri su Maps',
  },
  momentsKicker: {
    en: 'What Awaits',
    ar: 'في انتظاركم',
    fr: 'Ce Qui Vous Attend',
    de: 'Was Sie erwartet',
    es: 'Lo Que Te Espera',
    tr: 'Sizi Neler Bekliyor',
    it: 'Cosa Vi Aspetta',
  },
  rsvpLabel: {
    en: 'RSVP',
    ar: 'تأكيد الحضور',
    fr: 'Confirmer',
    de: 'Zusagen',
    es: 'Confirmar',
    tr: 'Katılım',
    it: 'Conferma',
  },
  rsvpNote: {
    en: 'Confirm your attendance via WhatsApp',
    ar: 'أكّدوا حضوركم عبر واتساب',
    fr: 'Confirmez votre présence via WhatsApp',
    de: 'Bestätigen Sie Ihre Teilnahme per WhatsApp',
    es: 'Confirma tu asistencia por WhatsApp',
    tr: 'WhatsApp üzerinden katılımınızı onaylayın',
    it: 'Conferma la tua presenza su WhatsApp',
  },
};

const PM_MAP: LocalizedText = { en: 'PM', ar: 'مساءً', fr: 'h', de: 'Uhr', es: 'PM', tr: 'ÖS', it: '' };

export const OCCASION_I18N: Record<OccasionId, OccasionFullTranslations> = {
  wedding: {
    heroKicker: {
      en: 'Our Wedding', ar: 'زفافنا', fr: 'Notre Mariage', de: 'Unsere Hochzeit', es: 'Nuestra Boda', tr: 'Düğünümüz', it: 'Il Nostro Matrimonio',
    },
    envelopeHeroFormal: {
      en: 'You are cordially', ar: 'يسعدنا ويشرفنا', fr: 'Vous êtes cordialement', de: 'Sie sind herzlich', es: 'Estás cordialmente', tr: 'Düğünümüze', it: 'Siete cordialmente',
    },
    envelopeHeroScript: {
      en: 'invited', ar: 'دعوتكم', fr: 'invités', de: 'eingeladen', es: 'invitado', tr: 'davetlisiniz', it: 'invitati',
    },
    inviteTitle: {
      en: 'Wedding Invitation', ar: 'دعوة زفاف', fr: 'Invitation de Mariage', de: 'Hochzeitseinladung', es: 'Invitación de Boda', tr: 'Düğün Davetiyesi', it: 'Invito di Matrimonio',
    },
    inviteSalutation: {
      en: 'Dear Family & Friends', ar: 'أهلنا وأصدقاءنا الأعزاء', fr: 'Chère Famille & Amis', de: 'Liebe Familie & Freunde', es: 'Querida Familia y Amigos', tr: 'Değerli Ailemiz ve Dostlarımız', it: 'Cara Famiglia e Amici',
    },
    inviteMessage: {
      en: 'We would be truly honored to have you by our side as we celebrate our wedding and begin our life together.',
      ar: 'يسعدنا ويشرّفنا دعوتكم لمشاركتنا أجمل ليلة في حياتنا، والاحتفال معنا ببداية رحلتنا السعيدة معًا.',
      fr: 'Nous serions profondément honorés de vous avoir à nos côtés pour célébrer notre mariage et commencer notre vie ensemble.',
      de: 'Es wäre uns eine große Ehre, unsere Hochzeit gemeinsam mit Ihnen zu feiern und unseren neuen Lebensabschnitt zu beginnen.',
      es: 'Sería un verdadero honor contar con tu presencia mientras celebramos nuestra boda y comenzamos nuestra vida juntos.',
      tr: 'Düğünümüzü kutlarken ve birlikte yeni hayatımıza başlarken yanımızda olmanızdan büyük onur duyarız.',
      it: 'Saremmo davvero onorati di avervi al nostro fianco per celebrare il nostro matrimonio e iniziare la nostra vita insieme.',
    },
    countdownKicker: {
      en: 'Moments Away', ar: 'لحظات قليلة', fr: 'Bientôt', de: 'Bald ist es soweit', es: 'Muy Pronto', tr: 'Çok Yakında', it: 'Tra Poco',
    },
    countdownTitle: {
      en: 'The Countdown', ar: 'العد التنازلي', fr: 'Le Compte à Rebours', de: 'Der Countdown', es: 'Cuenta Regresiva', tr: 'Geri Sayım', it: 'Conto alla Rovescia',
    },
    countdownSubtitle: {
      en: 'Until we celebrate together', ar: 'حتى نحتفل معًا', fr: "Jusqu'à notre célébration", de: 'Bis wir gemeinsam feiern', es: 'Hasta celebrar juntos', tr: 'Birlikte kutlayana kadar', it: 'Fino a festeggiare insieme',
    },
    scheduleTitle: {
      en: 'The Celebration', ar: 'الاحتفال', fr: 'La Célébration', de: 'Die Feier', es: 'La Celebración', tr: 'Kutlama', it: 'La Celebrazione',
    },
    venueTitle: {
      en: 'The Venue', ar: 'القاعة', fr: 'Le Lieu', de: 'Die Location', es: 'El Lugar', tr: 'Mekan', it: 'La Location',
    },
    venueName: {
      en: 'Royal Nile Pavilion', ar: 'قاعة النيل الملكية', fr: 'Pavillon Royal du Nil', de: 'Royal Nile Pavillon', es: 'Pabellón Real del Nilo', tr: 'Royal Nile Salonu', it: 'Padiglione Reale del Nilo',
    },
    momentsTitle: {
      en: 'Moments Together', ar: 'لحظات تجمعنا', fr: 'Moments Ensemble', de: 'Gemeinsame Momente', es: 'Momentos Juntos', tr: 'Birlikte Anlar', it: 'Momenti Insieme',
    },
    momentsSubtitle: {
      en: 'An evening filled with love, joy, and celebration',
      ar: 'ليلة مليئة بالحب والفرحة والذكريات الجميلة',
      fr: 'Une soirée remplie d’amour, de joie et de célébration',
      de: 'Ein Abend voller Liebe, Freude und unvergesslicher Momente',
      es: 'Una velada llena de amor, alegría y celebración',
      tr: 'Sevgi, neşe ve kutlama dolu bir akşam',
      it: 'Una serata piena d’amore, gioia e festa',
    },
    gratitudeTitle: {
      en: 'With Love & Gratitude', ar: 'مع خالص الحب والامتنان', fr: 'Avec Amour & Gratitude', de: 'Mit Liebe & Dankbarkeit', es: 'Con Amor y Gratitud', tr: 'Sevgi ve Minnetle', it: 'Con Amore e Gratitudine',
    },
    gratitudeText: {
      en: 'Having you there means the world to us',
      ar: 'وجودكم معنا هو أجمل ما يكتمل به فرحنا',
      fr: 'Votre présence compte énormément pour nous',
      de: 'Ihre Anwesenheit bedeutet uns die Welt',
      es: 'Tenerte allí significa el mundo para nosotros',
      tr: 'Orada olmanız bizim için dünyalara bedel',
      it: 'Avervi con noi significa tutto per noi',
    },
    rsvpMessage: {
      en: 'Hi Karim & Nour! Count me in for your wedding on September 18, 2027 — wishing you a lifetime of love! ❤️',
      ar: 'أهلاً كريم ونور! يسعدني تأكيد حضوري لحفل زفافكم يوم السبت ١٨ سبتمبر ٢٠٢٧. مع خالص التهاني ❤️',
      fr: 'Bonjour Karim & Nour ! Je confirme ma présence à votre mariage le 18 septembre 2027 ❤️',
      de: 'Hallo Karim & Nour! Ich bestätige gerne meine Teilnahme an eurer Hochzeit am 18. September 2027 ❤️',
      es: '¡Hola Karim y Nour! Confirmo mi asistencia a su boda el 18 de septiembre de 2027 ❤️',
      tr: 'Merhaba Karim & Nour! 18 Eylül 2027’deki düğününüze katılımımı onaylıyorum ❤️',
      it: 'Ciao Karim & Nour! Confermo con gioia la mia presenza al vostro matrimonio il 18 settembre 2027 ❤️',
    },
    monthYear: {
      en: 'September 2027', ar: 'سبتمبر ٢٠٢٧', fr: 'Septembre 2027', de: 'September 2027', es: 'Septiembre 2027', tr: 'Eylül 2027', it: 'Settembre 2027',
    },
    displayDate: {
      en: 'Saturday, September 18, 2027', ar: 'السبت، ١٨ سبتمبر ٢٠٢٧', fr: 'Samedi 18 Septembre 2027', de: 'Samstag, 18. September 2027', es: 'Sábado, 18 de Septiembre de 2027', tr: '18 Eylül 2027 Cumartesi', it: 'Sabato 18 Settembre 2027',
    },
    venueDate: {
      en: 'Saturday · 18 September 2027', ar: 'السبت · ١٨ سبتمبر ٢٠٢٧', fr: 'Samedi · 18 Septembre 2027', de: 'Samstag · 18. September 2027', es: 'Sábado · 18 Septiembre 2027', tr: 'Cumartesi · 18 Eylül 2027', it: 'Sabato · 18 Settembre 2027',
    },
    displayTime: {
      en: '7:00 PM', ar: '٧:٠٠ مساءً', fr: '19h00', de: '19:00 Uhr', es: '7:00 PM', tr: '19:00', it: '19:00',
    },
    scheduleItems: [
      {
        meridiem: PM_MAP,
        title: { en: 'Zaffa Gathering', ar: 'تجمع الزفة', fr: 'Rassemblement', de: 'Empfang', es: 'Recepción', tr: 'Karşılama', it: 'Accoglienza' },
        note: {
          en: 'Gathering at the main garden entrance before heading to the hall',
          ar: 'التجمع أمام البوابة الرئيسية للحديقة قبل التوجه إلى القاعة',
          fr: 'Rassemblement devant l’entrée principale du jardin avant la salle',
          de: 'Treffpunkt am Haupteingang des Gartens vor dem Einzug',
          es: 'Encuentro en la entrada principal del jardín antes de entrar al salón',
          tr: 'Salona geçmeden önce ana bahçe girişinde buluşma',
          it: 'Ritrovo all’ingresso principale del giardino prima della sala',
        },
      },
      {
        meridiem: PM_MAP,
        title: { en: 'Doors Open & Guest Arrival', ar: 'فتح الأبواب واستقبال الضيوف', fr: 'Ouverture des Portes', de: 'Einlass & Begrüßung', es: 'Apertura y Bienvenida', tr: 'Kapı Açılışı', it: 'Apertura e Arrivo Ospiti' },
        note: {
          en: 'Celebrating until the evening draws to a close',
          ar: 'نحتفل معًا حتى ختام السهرة',
          fr: 'Célébration ensemble jusqu’au bout de la nuit',
          de: 'Gemeinsames Feiern bis spät in die Nacht',
          es: 'Celebrando juntos hasta el final de la noche',
          tr: 'Gece boyunca birlikte kutlama',
          it: 'Festeggiando insieme fino a tarda sera',
        },
      },
    ],
    momentItems: [
      {
        title: { en: 'The Beginning', ar: 'البداية', fr: 'Le Début', de: 'Der Anfang', es: 'El Comienzo', tr: 'Başlangıç', it: 'L’Inizio' },
        text: {
          en: 'A new chapter begins with a great love.',
          ar: 'فصل جديد يبدأ بحب كبير.',
          fr: 'Un nouveau chapitre commence avec un grand amour.',
          de: 'Ein neues Kapitel beginnt mit großer Liebe.',
          es: 'Un nuevo capítulo comienza con un gran amor.',
          tr: 'Büyük bir aşkla yeni bir sayfa başlıyor.',
          it: 'Un nuovo capitolo inizia con un grande amore.',
        },
      },
      {
        title: { en: 'Dress Code', ar: 'ألوان الحفل', fr: 'Code Vestimentaire', de: 'Dresscode', es: 'Código de Vestimenta', tr: 'Kıyafet Kodu', it: 'Dress Code' },
        text: { en: '', ar: '', fr: '', de: '', es: '', tr: '', it: '' },
        dressCode: [
          {
            text: { en: 'Ladies’ Dresses', ar: 'فساتين السيدات', fr: 'Robes des Dames', de: 'Damenkleider', es: 'Vestidos de Damas', tr: 'Hanımefendiler', it: 'Abiti Signore' },
            swatches: [
              { en: 'Olive', ar: 'زيتي', fr: 'Olive', de: 'Oliv', es: 'Oliva', tr: 'Zeytin', it: 'Oliva' },
              { en: 'Burgundy', ar: 'نبيتي', fr: 'Bordeaux', de: 'Burgund', es: 'Burdeos', tr: 'Bordo', it: 'Borgogna' },
            ],
          },
          {
            text: { en: 'Gentlemen’s Suits', ar: 'بدل الرجال', fr: 'Costumes Messieurs', de: 'Herrenanzüge', es: 'Trajes Caballeros', tr: 'Beyefendiler', it: 'Abiti Signori' },
            swatches: [
              { en: 'Black', ar: 'أسود', fr: 'Noir', de: 'Schwarz', es: 'Negro', tr: 'Siyah', it: 'Nero' },
              { en: 'Grey', ar: 'رصاصي', fr: 'Gris', de: 'Grau', es: 'Gris', tr: 'Gri', it: 'Grigio' },
            ],
          },
        ],
      },
      {
        title: { en: 'Come Ready', ar: 'استعدّوا', fr: 'Soyez Prêts', de: 'Seid Bereit', es: 'Prepárense', tr: 'Hazır Olun', it: 'Preparatevi' },
        text: {
          en: 'For music, joy, and dancing all night.',
          ar: 'للموسيقى والفرحة والرقص طوال الليل.',
          fr: 'Pour la musique, la joie et la danse toute la nuit.',
          de: 'Für Musik, Freude und Tanz die ganze Nacht.',
          es: 'Para música, alegría y baile toda la noche.',
          tr: 'Gece boyu müzik, neşe ve dans için.',
          it: 'Per musica, gioia e balli tutta la notte.',
        },
      },
    ],
  },
  engagement: {
    heroKicker: { en: 'Our Engagement', ar: 'خطوبتنا', fr: 'Nos Fiançailles', de: 'Unsere Verlobung', es: 'Nuestro Compromiso', tr: 'Nişanımız', it: 'Il Nostro Fidanzamento' },
    envelopeHeroFormal: { en: 'Join us to celebrate', ar: 'شاركونا فرحة', fr: 'Célébrez avec nous', de: 'Feiern Sie mit uns', es: 'Celebra con nosotros', tr: 'Nişanımıza', it: 'Festeggiate con noi' },
    envelopeHeroScript: { en: 'our engagement', ar: 'خطوبتنا', fr: 'nos fiançailles', de: 'unsere Verlobung', es: 'nuestro compromiso', tr: 'davetlisiniz', it: 'il fidanzamento' },
    inviteTitle: { en: 'Engagement Invitation', ar: 'دعوة خطوبة', fr: 'Invitation de Fiançailles', de: 'Verlobungseinladung', es: 'Invitación de Compromiso', tr: 'Nişan Davetiyesi', it: 'Invito di Fidanzamento' },
    inviteSalutation: { en: 'Dear Family & Friends', ar: 'أحبابنا وأصدقاءنا الأعزاء', fr: 'Chère Famille & Amis', de: 'Liebe Familie & Freunde', es: 'Querida Familia y Amigos', tr: 'Sevgili Ailemiz ve Dostlarımız', it: 'Cara Famiglia e Amici' },
    inviteMessage: {
      en: 'With hearts full of joy, we invite you to celebrate our engagement and share this unforgettable milestone with us.',
      ar: 'بكل الحب والسعادة، ندعوكم لمشاركتنا فرحة خطوبتنا والاحتفال معنا بهذه الخطوة الجميلة.',
      fr: 'Avec une immense joie, nous vous invitons à célébrer nos fiançailles et partager ce moment inoubliable.',
      de: 'Voller Freude laden wir Sie ein, unsere Verlobung und diesen unvergesslichen Meilenstein mit uns zu feiern.',
      es: 'Con el corazón lleno de alegría, te invitamos a celebrar nuestro compromiso y compartir este momento inolvidable.',
      tr: 'Büyük bir mutlulukla nişanımızı kutlamak ve bu özel günü bizimle paylaşmak üzere sizleri davet ediyoruz.',
      it: 'Con immensa gioia vi invitiamo a celebrare il nostro fidanzamento e condividere questo traguardo indimenticabile.',
    },
    countdownKicker: { en: 'Counting Down', ar: 'لحظات قليلة', fr: 'Bientôt', de: 'Bald soweit', es: 'Cuenta Regresiva', tr: 'Çok Yakında', it: 'Tra Poco' },
    countdownTitle: { en: 'The Countdown', ar: 'العد التنازلي', fr: 'Le Compte à Rebours', de: 'Der Countdown', es: 'Cuenta Regresiva', tr: 'Geri Sayım', it: 'Conto alla Rovescia' },
    countdownSubtitle: { en: 'Until our engagement party', ar: 'حتى حفل خطوبتنا', fr: 'Jusqu’à nos fiançailles', de: 'Bis zu unserer Verlobungsfeier', es: 'Hasta nuestra fiesta de compromiso', tr: 'Nişan törenimize kadar', it: 'Fino alla nostra festa di fidanzamento' },
    scheduleTitle: { en: 'Evening Program', ar: 'برنامج السهرة', fr: 'Programme', de: 'Abendprogramm', es: 'Programa', tr: 'Akşam Programı', it: 'Programma della Serata' },
    venueTitle: { en: 'The Venue', ar: 'مكان الحفل', fr: 'Le Lieu', de: 'Die Location', es: 'El Lugar', tr: 'Mekan', it: 'La Location' },
    venueName: { en: 'Villa Jasmine Terrace', ar: 'تراس فيلا ياسمين', fr: 'Terrasse Villa Jasmin', de: 'Villa Jasmin Terrasse', es: 'Terraza Villa Jazmín', tr: 'Villa Yasemin Teras', it: 'Terrazza Villa Gelsomino' },
    momentsTitle: { en: 'What Awaits', ar: 'أجواء الحفل', fr: 'Ambiance', de: 'Highlights', es: 'Detalles', tr: 'Gece Detayları', it: 'Momenti Speciali' },
    momentsSubtitle: { en: 'An intimate evening of romance, rings, and joy', ar: 'سهرة راقية مليئة بالحب والفرحة', fr: 'Une soirée romantique pleine de joie', de: 'Ein romantischer Abend voller Freude', es: 'Una noche romántica llena de alegría', tr: 'Romantizm ve neşe dolu özel bir akşam', it: 'Una serata romantica piena di gioia' },
    gratitudeTitle: { en: 'With Love & Gratitude', ar: 'مع خالص الحب والامتنان', fr: 'Avec Amour & Gratitude', de: 'Mit Liebe & Dankbarkeit', es: 'Con Amor y Gratitud', tr: 'Sevgi ve Minnetle', it: 'Con Amore e Gratitudine' },
    gratitudeText: { en: 'Your presence makes our engagement truly unforgettable', ar: 'حضوركم يضاعف فرحتنا في يوم خطوبتنا', fr: 'Votre présence rend nos fiançailles inoubliables', de: 'Ihre Anwesenheit macht unsere Verlobung unvergesslich', es: 'Tu presencia hace nuestro compromiso inolvidable', tr: 'Varlığınız nişanımızı unutulmaz kılıyor', it: 'La vostra presenza rende il nostro fidanzamento indimenticabile' },
    rsvpMessage: { en: 'Congratulations on your engagement! I will be delighted to attend! 💍❤️', ar: 'ألف مبروك الخطوبة! يسعدني تأكيد حضوري ومشاركتكم الفرحة 💍❤️', fr: 'Félicitations pour vos fiançailles ! Je serai ravi(e) d’être présent(e) 💍❤️', de: 'Herzlichen Glückwunsch zur Verlobung! Ich bin gerne dabei 💍❤️', es: '¡Felicidades por su compromiso! Con gusto asistiré 💍❤️', tr: 'Nişanınız kutlu olsun! Katılımımı onaylıyorum 💍❤️', it: 'Congratulazioni per il fidanzamento! Sarò felice di partecipare 💍❤️' },
    monthYear: { en: 'October 2027', ar: 'أكتوبر ٢٠٢٧', fr: 'Octobre 2027', de: 'Oktober 2027', es: 'Octubre 2027', tr: 'Ekim 2027', it: 'Ottobre 2027' },
    displayDate: { en: 'Sunday, October 24, 2027', ar: 'الأحد، ٢٤ أكتوبر ٢٠٢٧', fr: 'Dimanche 24 Octobre 2027', de: 'Sonntag, 24. Oktober 2027', es: 'Domingo, 24 de Octubre de 2027', tr: '24 Ekim 2027 Pazar', it: 'Domenica 24 Ottobre 2027' },
    venueDate: { en: 'Sunday · 24 October 2027', ar: 'الأحد · ٢٤ أكتوبر ٢٠٢٧', fr: 'Dimanche · 24 Octobre 2027', de: 'Sonntag · 24. Oktober 2027', es: 'Domingo · 24 Octubre 2027', tr: 'Pazar · 24 Ekim 2027', it: 'Domenica · 24 Ottobre 2027' },
    displayTime: { en: '7:30 PM', ar: '٧:٣٠ مساءً', fr: '19h30', de: '19:30 Uhr', es: '7:30 PM', tr: '19:30', it: '19:30' },
    scheduleItems: [
      { meridiem: PM_MAP, title: { en: 'Guest Welcome & Photos', ar: 'استقبال الضيوف والتصوير', fr: 'Accueil & Photos', de: 'Empfang & Fotos', es: 'Bienvenida y Fotos', tr: 'Karşılama ve Fotoğraf', it: 'Accoglienza e Foto' }, note: { en: 'Welcome drinks on the terrace garden', ar: 'مشروبات ترحيبية على تراس الحديقة', fr: 'Verre de bienvenue sur la terrasse', de: 'Begrüßungsgetränke auf der Terrasse', es: 'Bebidas de bienvenida en la terraza', tr: 'Teras bahçede hoş geldiniz ikramları', it: 'Drink di benvenuto in terrazza' } },
      { meridiem: PM_MAP, title: { en: 'Ring Exchange & Celebration', ar: 'تبادل الدبل والاحتفال', fr: 'Échange des Alliances', de: 'Ringtausch & Feier', es: 'Intercambio de Anillos', tr: 'Yüzük Takma Töreni', it: 'Scambio Anelli e Festa' }, note: { en: 'Music, dinner, and dancing all evening', ar: 'عشاء وموسيقى واحتفال طوال السهرة', fr: 'Dîner, musique et fête toute la soirée', de: 'Abendessen, Musik und Tanz', es: 'Cena, música y baile toda la noche', tr: 'Yemek, müzik ve gece boyu kutlama', it: 'Cena, musica e festa tutta la sera' } },
    ],
    momentItems: [
      { title: { en: 'She Said Yes', ar: 'بداية الحكاية', fr: 'Elle a dit Oui', de: 'Sie sagte Ja', es: 'Dijo Que Sí', tr: 'Evet Dedi', it: 'Ha Detto Sì' }, text: { en: 'Celebrating the promise of forever together.', ar: 'نحتفل معًا بوعد العمر وبداية مشوارنا.', fr: 'Célébrer la promesse de toujours.', de: 'Das Versprechen für immer feiern.', es: 'Celebrando la promesa de un futuro juntos.', tr: 'Sonsuza dek birlikte olma sözünü kutluyoruz.', it: 'Festeggiando la promessa del per sempre.' } },
      { title: { en: 'Dress Code', ar: 'ألوان الحفل', fr: 'Code Vestimentaire', de: 'Dresscode', es: 'Código de Vestimenta', tr: 'Kıyafet Kodu', it: 'Dress Code' }, text: { en: '', ar: '', fr: '', de: '', es: '', tr: '', it: '' }, dressCode: [{ text: { en: 'Formal Evening Attire', ar: 'ملابس سهرة أنيقة', fr: 'Tenue de Soirée', de: 'Abendgarderobe', es: 'Etiqueta de Noche', tr: 'Şık Akşam Kıyafeti', it: 'Abito da Sera' }, swatches: [{ en: 'Burgundy', ar: 'نبيتي', fr: 'Bordeaux', de: 'Burgund', es: 'Burdeos', tr: 'Bordo', it: 'Borgogna' }, { en: 'Champagne', ar: 'شامبين', fr: 'Champagne', de: 'Champagner', es: 'Champán', tr: 'Şampanya', it: 'Champagne' }] }] },
      { title: { en: 'Live Music', ar: 'موسيقى واحتفال', fr: 'Musique Live', de: 'Live-Musik', es: 'Música en Vivo', tr: 'Canlı Müzik', it: 'Musica dal Vivo' }, text: { en: 'Bring your best smile and dancing shoes.', ar: 'أجواء موسيقية مبهجة وذكريات لا تُنسى.', fr: 'Une ambiance musicale inoubliable.', de: 'Unvergessliche Musik und Stimmung.', es: 'Música y recuerdos inolvidables.', tr: 'Unutulmaz müzik ve eğlence.', it: 'Musica e ricordi indimenticabili.' } },
    ],
  },
  katb_ketab: {
    heroKicker: { en: 'Marriage Contract', ar: 'عقد قران', fr: 'Cérémonie de Mariage', de: 'Eheschließung', es: 'Ceremonia Matrimonial', tr: 'Nikah Törenimiz', it: 'Cerimonia Nuziale' },
    envelopeHeroFormal: { en: 'You are warmly', ar: 'نتشرف بدعوتكم', fr: 'Vous êtes chaleureusement', de: 'Sie sind herzlich', es: 'Te invitamos con cariño', tr: 'Nikah törenimize', it: 'Siete calorosamente' },
    envelopeHeroScript: { en: 'invited', ar: 'لعقد القران', fr: 'invités', de: 'eingeladen', es: 'a celebrar', tr: 'davetlisiniz', it: 'invitati' },
    inviteTitle: { en: 'Marriage Contract Invitation', ar: 'دعوة عقد قران', fr: 'Invitation de Mariage', de: 'Einladung zur Trauung', es: 'Invitación de Ceremonia', tr: 'Nikah Davetiyesi', it: 'Invito alla Cerimonia' },
    inviteSalutation: { en: 'Dear Family & Loved Ones', ar: 'أهلنا وأحبابنا الكرام', fr: 'Chère Famille & Proches', de: 'Liebe Familie & Liebste', es: 'Querida Familia y Seres Queridos', tr: 'Değerli Ailemiz ve Sevdiklerimiz', it: 'Cara Famiglia e Cari Amici' },
    inviteMessage: { en: 'We warmly invite you to witness and bless our marriage contract ceremony as we begin our blessed journey together.', ar: 'نتشرف بدعوتكم لحضور حفل عقد قراننا ومشاركتنا الدعاء والفرحة في هذا اليوم المبارك.', fr: 'Nous vous invitons chaleureusement à bénir notre union lors de notre cérémonie de mariage.', de: 'Wir laden Sie herzlich ein, unsere Trauung zu begleiten und unseren gemeinsamen Weg zu segnen.', es: 'Te invitamos cordialmente a ser testigo y bendecir nuestra ceremonia matrimonial.', tr: 'Bu mübarek günde nikah akdimize şahitlik etmenizden ve dualarınızla yanımızda olmanızdan onur duyarız.', it: 'Vi invitiamo calorosamente a benedire la nostra unione nella nostra cerimonia nuziale.' },
    countdownKicker: { en: 'Blessed Day', ar: 'يوم مبارك', fr: 'Jour Béni', de: 'Gesegneter Tag', es: 'Día Bendecido', tr: 'Mübarek Gün', it: 'Giorno Benedetto' },
    countdownTitle: { en: 'The Countdown', ar: 'العد التنازلي', fr: 'Le Compte à Rebours', de: 'Der Countdown', es: 'Cuenta Regresiva', tr: 'Geri Sayım', it: 'Conto alla Rovescia' },
    countdownSubtitle: { en: 'Until our blessed day', ar: 'حتى يومنا المبارك', fr: 'Jusqu’à notre grand jour', de: 'Bis zu unserem besonderen Tag', es: 'Hasta nuestro gran día', tr: 'Mübarek günümüze kadar', it: 'Fino al nostro giorno speciale' },
    scheduleTitle: { en: 'Ceremony Details', ar: 'تفاصيل العقد', fr: 'Détails de la Cérémonie', de: 'Ablauf der Trauung', es: 'Detalles de la Ceremonia', tr: 'Tören Programı', it: 'Dettagli Cerimonia' },
    venueTitle: { en: 'The Mosque Hall', ar: 'قاعة المسجد', fr: 'La Salle de Cérémonie', de: 'Der Zeremoniensaal', es: 'El Salón de Ceremonia', tr: 'Nikah Salonu', it: 'Sala della Cerimonia' },
    venueName: { en: 'Al-Moshir Mosque Hall', ar: 'قاعة مسجد المشير', fr: 'Salle Al-Moshir', de: 'Al-Moshir Saal', es: 'Salón Al-Moshir', tr: 'Al-Moshir Salonu', it: 'Sala Al-Moshir' },
    momentsTitle: { en: 'Blessed Moments', ar: 'لحظات مباركة', fr: 'Moments Bénis', de: 'Besondere Momente', es: 'Momentos Bendecidos', tr: 'Özel Anlar', it: 'Momenti Speciali' },
    momentsSubtitle: { en: 'Filled with barakah, love, and family warmth', ar: 'يوم عامر بالبركة والدعاء ودفء الأحبة', fr: 'Rempli de bénédictions et de chaleur familiale', de: 'Voller Segen, Liebe und familiärer Wärme', es: 'Lleno de bendiciones, amor y calidez familiar', tr: 'Bereket, sevgi ve aile sıcaklığı dolu bir gün', it: 'Pieno di benedizioni, amore e calore familiare' },
    gratitudeTitle: { en: 'With Love & Prayers', ar: 'مع خالص الحب والدعاء', fr: 'Avec Amour & Prières', de: 'Mit Liebe & Gebeten', es: 'Con Amor y Oraciones', tr: 'Sevgi ve Dualarla', it: 'Con Amore e Preghiere' },
    gratitudeText: { en: 'Your prayers and presence mean everything to us', ar: 'دعواتكم وحضوركم أجمل هدية لنا', fr: 'Vos prières et votre présence comptent infiniment', de: 'Ihre Gebete und Anwesenheit bedeuten uns alles', es: 'Tus oraciones y presencia lo son todo para nosotros', tr: 'Dualarınız ve varlığınız bizim için en güzel hediye', it: 'Le vostre preghiere e presenza significano tutto per noi' },
    rsvpMessage: { en: 'BarakAllahu lakuma! I confirm my attendance for your marriage contract ceremony! 🤍', ar: 'بارك الله لكما وبارك عليكما! يسعدني تأكيد حضوري لحفل عقد القران 🤍', fr: 'Félicitations ! Je confirme ma présence à votre cérémonie 🤍', de: 'Herzlichen Glückwunsch! Ich bestätige meine Teilnahme 🤍', es: '¡Felicidades! Confirmo mi asistencia a su ceremonia 🤍', tr: 'Allah mübarek etsin! Nikah töreninize katılımımı onaylıyorum 🤍', it: 'Auguri! Confermo la mia presenza alla cerimonia 🤍' },
    monthYear: { en: 'November 2027', ar: 'نوفمبر ٢٠٢٧', fr: 'Novembre 2027', de: 'November 2027', es: 'Noviembre 2027', tr: 'Kasım 2027', it: 'Novembre 2027' },
    displayDate: { en: 'Friday, November 5, 2027', ar: 'الجمعة، ٥ نوفمبر ٢٠٢٧', fr: 'Vendredi 5 Novembre 2027', de: 'Freitag, 5. November 2027', es: 'Viernes, 5 de Noviembre de 2027', tr: '5 Kasım 2027 Cuma', it: 'Venerdì 5 Novembre 2027' },
    venueDate: { en: 'Friday · 5 November 2027', ar: 'الجمعة · ٥ نوفمبر ٢٠٢٧', fr: 'Vendredi · 5 Novembre 2027', de: 'Freitag · 5. November 2027', es: 'Viernes · 5 Noviembre 2027', tr: 'Cuma · 5 Kasım 2027', it: 'Venerdì · 5 Novembre 2027' },
    displayTime: { en: '4:30 PM', ar: '٤:٣٠ عصرًا', fr: '16h30', de: '16:30 Uhr', es: '4:30 PM', tr: '16:30', it: '16:30' },
    scheduleItems: [
      { meridiem: PM_MAP, title: { en: 'Guest Arrival & Gathering', ar: 'وصول الضيوف والتجمع', fr: 'Arrivée des Invités', de: 'Ankunft der Gäste', es: 'Llegada de Invitados', tr: 'Misafir Karşılama', it: 'Arrivo Ospiti' }, note: { en: 'At the main ceremony hall', ar: 'في قاعة المناسبات الرئيسية بالمسجد', fr: 'Dans la salle principale', de: 'Im Hauptsaal', es: 'En el salón principal', tr: 'Ana nikah salonunda', it: 'Nella sala principale' } },
      { meridiem: PM_MAP, title: { en: 'Marriage Contract Ceremony & Prayers', ar: 'مراسم عقد القران والدعاء', fr: 'Cérémonie & Bénédictions', de: 'Trauung & Gebete', es: 'Ceremonia y Bendiciones', tr: 'Nikah Akdi ve Dualar', it: 'Cerimonia e Benedizioni' }, note: { en: 'Followed by photos and family reception', ar: 'يليه التصوير واستقبال التهاني', fr: 'Suivi des photos et de la réception', de: 'Anschließend Fotos & Empfang', es: 'Seguido de fotos y recepción familiar', tr: 'Ardından fotoğraf çekimi ve tebrikler', it: 'A seguire foto e ricevimento' } },
    ],
    momentItems: [
      { title: { en: 'A Blessed Union', ar: 'رباط مبارك', fr: 'Une Union Bénie', de: 'Ein Gesegneter Bund', es: 'Una Unión Bendecida', tr: 'Mübarek Birliktelik', it: 'Un’Unione Benedetta' }, text: { en: 'May Allah bless our marriage with tranquility and mercy.', ar: 'اللهم بارك لنا وبارك علينا واجمع بيننا في خير.', fr: 'Que cette union soit bénie de paix et de tendresse.', de: 'Möge diese Ehe voller Frieden und Liebe sein.', es: 'Que esta unión esté llena de paz y amor.', tr: 'Allah evliliğimizi huzur ve bereketle daim kılsın.', it: 'Che questa unione sia benedetta di pace e amore.' } },
      { title: { en: 'Modest Elegance', ar: 'أناقة هادئة', fr: 'Élégance Sobre', de: 'Elegante Kleidung', es: 'Elegancia Serena', tr: 'Zarif Şıklık', it: 'Eleganza Sobria' }, text: { en: '', ar: '', fr: '', de: '', es: '', tr: '', it: '' }, dressCode: [{ text: { en: 'Suggested Tones', ar: 'الألوان المقترحة', fr: 'Tons Suggérés', de: 'Empfohlene Farben', es: 'Tonos Sugeridos', tr: 'Önerilen Tonlar', it: 'Tonalità Consigliate' }, swatches: [{ en: 'Champagne', ar: 'ذهبي هادئ', fr: 'Champagne', de: 'Champagner', es: 'Champán', tr: 'Şampanya', it: 'Champagne' }, { en: 'Ivory', ar: 'أوف وايت', fr: 'Ivoire', de: 'Elfenbein', es: 'Marfil', tr: 'Fildişi', it: 'Avorio' }] }] },
      { title: { en: 'Sweet Memories', ar: 'ذكريات جميلة', fr: 'Doux Souvenirs', de: 'Schöne Erinnerungen', es: 'Dulces Recuerdos', tr: 'Tatlı Anılar', it: 'Dolci Ricordi' }, text: { en: 'Stay after the ceremony for family photos & sweets.', ar: 'نتشرف بالتقاط الصور التذكارية وتقديم الحلويات.', fr: 'Restez après la cérémonie pour les photos et douceurs.', de: 'Bleiben Sie danach für Familienfotos & Süßigkeiten.', es: 'Quédate después para fotos familiares y dulces.', tr: 'Tören sonrası aile fotoğrafları ve ikramlar için bekleriz.', it: 'Restate dopo la cerimonia per foto e dolci.' } },
    ],
  },
  birthday: {
    heroKicker: { en: 'Birthday Celebration', ar: 'احتفال عيد ميلاد', fr: 'Anniversaire', de: 'Geburtstagsfeier', es: 'Fiesta de Cumpleaños', tr: 'Doğum Günü Kutlaması', it: 'Festa di Compleanno' },
    envelopeHeroFormal: { en: 'Come celebrate', ar: 'أهلاً بكم في', fr: 'Venez fêter', de: 'Feiert mit uns', es: 'Ven a celebrar', tr: 'Doğum günümüze', it: 'Venite a festeggiare' },
    envelopeHeroScript: { en: 'with us', ar: 'عيد ميلادي', fr: 'avec nous', de: 'Geburtstag', es: 'con nosotros', tr: 'davetlisiniz', it: 'con noi' },
    inviteTitle: { en: 'You Are Invited!', ar: 'دعوة عيد ميلاد', fr: 'Invitation Anniversaire', de: 'Geburtstagseinladung', es: '¡Estás Invitado!', tr: 'Doğum Günü Davetiyesi', it: 'Sei Invitato!' },
    inviteSalutation: { en: 'Dear Friends & Family', ar: 'أصدقائي وأهلي الأعزاء', fr: 'Chers Amis & Famille', de: 'Liebe Freunde & Familie', es: 'Queridos Amigos y Familia', tr: 'Sevgili Arkadaşlar ve Ailem', it: 'Cari Amici e Famiglia' },
    inviteMessage: { en: 'Come celebrate another wonderful year! Join us for an evening of joy, laughter, music, cake, and unforgettable memories.', ar: 'يسعدني دعوتكم للاحتفال بعيد ميلادي وقضاء سهرة مليئة بالفرح والموسيقى والذكريات الجميلة معًا.', fr: 'Venez célébrer une nouvelle année merveilleuse pleine de rires, musique et gâteau !', de: 'Feiert mit uns ein neues wunderbares Jahr voller Lachen, Musik und Torte!', es: '¡Ven a celebrar un año maravilloso lleno de risas, música y pastel!', tr: 'Neşe, kahkaha, müzik ve pasta dolu harika bir doğum günü akşamına davetlisiniz!', it: 'Vieni a festeggiare un nuovo splendido anno tra risate, musica e torta!' },
    countdownKicker: { en: 'Party Time', ar: 'قريبًا جدًا', fr: 'C’est la Fête', de: 'Partyzeit', es: 'Hora de Fiesta', tr: 'Parti Zamanı', it: 'È Ora di Festa' },
    countdownTitle: { en: 'Party Countdown', ar: 'العد التنازلي للحفل', fr: 'Compte à Rebours', de: 'Party-Countdown', es: 'Cuenta Regresiva', tr: 'Geri Sayım', it: 'Conto alla Rovescia' },
    countdownSubtitle: { en: 'Until the celebration begins', ar: 'حتى يبدأ الاحتفال', fr: 'Avant le début de la fête', de: 'Bis die Party startet', es: 'Hasta que comience la fiesta', tr: 'Kutlama başlayana kadar', it: 'Fino all’inizio della festa' },
    scheduleTitle: { en: 'Party Lineup', ar: 'برنامج الحفل', fr: 'Programme', de: 'Programm', es: 'Programa', tr: 'Parti Programı', it: 'Programma' },
    venueTitle: { en: 'Party Venue', ar: 'مكان الحفل', fr: 'Le Lieu', de: 'Location', es: 'Lugar', tr: 'Mekan', it: 'Location' },
    venueName: { en: 'The Rooftop Lounge', ar: 'ذا روف توب لاونج', fr: 'The Rooftop Lounge', de: 'The Rooftop Lounge', es: 'The Rooftop Lounge', tr: 'The Rooftop Lounge', it: 'The Rooftop Lounge' },
    momentsTitle: { en: 'Party Vibes', ar: 'أجواء السهرة', fr: 'Ambiance', de: 'Party-Stimmung', es: 'Ambiente', tr: 'Parti Havası', it: 'Atmosfera' },
    momentsSubtitle: { en: 'Good music, great company, and golden candles', ar: 'موسيقى جميلة وصحبة رائعة وذكريات لا تُنسى', fr: 'Bonne musique, belle compagnie et bougies dorées', de: 'Gute Musik, tolle Gäste und Kerzenschein', es: 'Buena música, gran compañía y velas doradas', tr: 'Harika müzik, güzel dostlar ve mum ışığı', it: 'Buona musica, splendida compagnia e candele dorate' },
    gratitudeTitle: { en: 'Can’t Wait to See You', ar: 'في انتظاركم بكل حب', fr: 'Hâte de Vous Voir', de: 'Wir freuen uns auf euch', es: 'Te Esperamos', tr: 'Sizi Bekliyoruz', it: 'Non Vediamo l’Ora' },
    gratitudeText: { en: 'Celebrating with you is the best gift of all', ar: 'وجودكم معايا هو أجمل هدية في عيد ميلادي', fr: 'Fêter avec vous est le plus beau cadeau', de: 'Mit euch zu feiern ist das schönste Geschenk', es: 'Celebrar contigo es el mejor regalo', tr: 'Sizinle kutlamak en güzel hediye', it: 'Festeggiare con voi è il regalo più bello' },
    rsvpMessage: { en: 'Happy Birthday! Count me in for the celebration! 🎉🎂', ar: 'كل سنة وأنتِ طيبة! يسعدني تأكيد حضوري لحفل عيد الميلاد 🎉🎂', fr: 'Joyeux anniversaire ! Je serai présent(e) ! 🎉🎂', de: 'Alles Gute zum Geburtstag! Ich bin dabei! 🎉🎂', es: '¡Feliz cumpleaños! ¡Cuenta conmigo! 🎉🎂', tr: 'Mutlu yıllar! Kutlamaya katılıyorum! 🎉🎂', it: 'Buon compleanno! Ci sarò sicuramente! 🎉🎂' },
    monthYear: { en: 'December 2027', ar: 'ديسمبر ٢٠٢٧', fr: 'Décembre 2027', de: 'Dezember 2027', es: 'Diciembre 2027', tr: 'Aralık 2027', it: 'Dicembre 2027' },
    displayDate: { en: 'Sunday, December 12, 2027', ar: 'الأحد، ١٢ ديسمبر ٢٠٢٧', fr: 'Dimanche 12 Décembre 2027', de: 'Sonntag, 12. Dezember 2027', es: 'Domingo, 12 de Diciembre de 2027', tr: '12 Aralık 2027 Pazar', it: 'Domenica 12 Dicembre 2027' },
    venueDate: { en: 'Sunday · 12 December 2027', ar: 'الأحد · ١٢ ديسمبر ٢٠٢٧', fr: 'Dimanche · 12 Décembre 2027', de: 'Sonntag · 12. Dezember 2027', es: 'Domingo · 12 Diciembre 2027', tr: 'Pazar · 12 Aralık 2027', it: 'Domenica · 12 Dicembre 2027' },
    displayTime: { en: '8:00 PM', ar: '٨:٠٠ مساءً', fr: '20h00', de: '20:00 Uhr', es: '8:00 PM', tr: '20:00', it: '20:00' },
    scheduleItems: [
      { meridiem: PM_MAP, title: { en: 'Arrival & Cocktails', ar: 'استقبال الضيوف والضيافة', fr: 'Arrivée & Cocktails', de: 'Ankunft & Drinks', es: 'Llegada y Cócteles', tr: 'Karşılama', it: 'Arrivo e Cocktail' }, note: { en: 'Rooftop lounge drinks & music warm-up', ar: 'مشروبات وموسيقى هادئة على الروف', fr: 'Boissons et musique sur le rooftop', de: 'Drinks und Musik auf der Dachterrasse', es: 'Bebidas y música en la terraza', tr: 'Teras lounge ikramları ve müzik', it: 'Drink e musica sulla terrazza' } },
      { meridiem: PM_MAP, title: { en: 'Cake & Wishes', ar: 'تقطيع التورتة والأمنيات', fr: 'Gâteau & Vœux', de: 'Torte & Wünsche', es: 'Pastel y Deseos', tr: 'Pasta ve Dilekler', it: 'Torta e Auguri' }, note: { en: 'Followed by DJ set and dancing', ar: 'يليه فقرة الموسيقى والاحتفال', fr: 'Suivi du DJ et de la danse', de: 'Anschließend DJ und Tanz', es: 'Seguido de DJ y baile', tr: 'Ardından DJ ve dans', it: 'A seguire DJ set e balli' } },
    ],
    momentItems: [
      { title: { en: 'Make a Wish', ar: 'عام جديد سعيد', fr: 'Faites un Vœu', de: 'Wünsch dir was', es: 'Pide un Deseo', tr: 'Bir Dilek Tut', it: 'Esprimi un Desiderio' }, text: { en: 'Toasting to a bright new chapter ahead.', ar: 'نحتفل بعام جديد مليء بالنجاح والسعادة.', fr: 'Trinquons à une nouvelle année radieuse.', de: 'Auf ein wundervolles neues Jahr.', es: 'Brindando por un nuevo año brillante.', tr: 'Parlak yeni bir yaşa kadeh kaldırıyoruz.', it: 'Brindiamo a un nuovo splendido capitolo.' } },
      { title: { en: 'Dress Code', ar: 'ستيل الحفل', fr: 'Code Vestimentaire', de: 'Dresscode', es: 'Código de Vestimenta', tr: 'Kıyafet Kodu', it: 'Dress Code' }, text: { en: '', ar: '', fr: '', de: '', es: '', tr: '', it: '' }, dressCode: [{ text: { en: 'Chic Cocktail', ar: 'إطلالة سهرة أنيقة', fr: 'Cocktail Chic', de: 'Cocktail Chic', es: 'Cóctel Chic', tr: 'Şık Kokteyl', it: 'Cocktail Chic' }, swatches: [{ en: 'Black', ar: 'أسود', fr: 'Noir', de: 'Schwarz', es: 'Negro', tr: 'Siyah', it: 'Nero' }, { en: 'Gold', ar: 'ذهبي', fr: 'Or', de: 'Gold', es: 'Dorado', tr: 'Altın', it: 'Oro' }] }] },
      { title: { en: 'Dance All Night', ar: 'موسيقى وبهجة', fr: 'Danser Toute la Nuit', de: 'Die ganze Nacht tanzen', es: 'Bailar Toda la Noche', tr: 'Gece Boyu Dans', it: 'Ballare Tutta la Notte' }, text: { en: 'Curated playlist & non-stop celebration.', ar: 'أجمل الأغاني والأجواء المبهجة طوال الليل.', fr: 'Playlist choisie et fête non-stop.', de: 'Beste Musik und nonstop Feier.', es: 'Playlist especial y fiesta sin parar.', tr: 'Özel müzik listesi ve kesintisiz eğlence.', it: 'Playlist curata e festa senza sosta.' } },
    ],
  },
  graduation: {
    heroKicker: { en: 'Graduation Party', ar: 'حفل تخرج', fr: 'Remise des Diplômes', de: 'Abschlussfeier', es: 'Fiesta de Graduación', tr: 'Mezuniyet Kutlaması', it: 'Festa di Laurea' },
    envelopeHeroFormal: { en: 'You are invited to', ar: 'شاركوني فرحة', fr: 'Venez célébrer', de: 'Feiern Sie mit', es: 'Te invito a celebrar', tr: 'Mezuniyetime', it: 'Siete invitati a' },
    envelopeHeroScript: { en: 'celebrate', ar: 'التخرج', fr: 'mon diplôme', de: 'den Abschluss', es: 'mi graduación', tr: 'davetlisiniz', it: 'festeggiare' },
    inviteTitle: { en: 'Graduation Invitation', ar: 'دعوة حفل تخرج', fr: 'Invitation Diplôme', de: 'Einladung zur Abschlussfeier', es: 'Invitación de Graduación', tr: 'Mezuniyet Davetiyesi', it: 'Invito di Laurea' },
    inviteSalutation: { en: 'Dear Family & Friends', ar: 'أهلي وأصدقائي الأعزاء', fr: 'Chère Famille & Amis', de: 'Liebe Familie & Freunde', es: 'Querida Familia y Amigos', tr: 'Değerli Ailem ve Arkadaşlarım', it: 'Cara Famiglia e Amici' },
    inviteMessage: { en: 'The tassel was worth the hassle! Join us as we celebrate this proud achievement and toast to a bright future.', ar: 'بعد سنوات من الجد والاجتهاد، يسعدني دعوتكم لمشاركتي فرحة التخرج والاحتفال بهذا الإنجاز الكبير.', fr: 'Après des années d’efforts, rejoignez-nous pour célébrer cette fière réussite et trinquer à l’avenir !', de: 'Nach Jahren harter Arbeit feiern wir diesen stolzen Meilenstein und stoßen auf die Zukunft an!', es: '¡Acompáñanos a celebrar este gran logro y brindar por un futuro brillante!', tr: 'Yılların emeğinin ardından bu gururlu başarıyı birlikte kutlamaya davetlisiniz!', it: 'Unisciti a noi per festeggiare questo grande traguardo e brindare al futuro!' },
    countdownKicker: { en: 'We Made It', ar: 'لحظة الفخر', fr: 'Objectif Atteint', de: 'Geschafft', es: 'Lo Logramos', tr: 'Başardık', it: 'Ce l’Abbiamo Fatta' },
    countdownTitle: { en: 'The Countdown', ar: 'العد التنازلي', fr: 'Compte à Rebours', de: 'Der Countdown', es: 'Cuenta Regresiva', tr: 'Geri Sayım', it: 'Conto alla Rovescia' },
    countdownSubtitle: { en: 'Until graduation night', ar: 'حتى ليلة التخرج', fr: 'Jusqu’à la soirée', de: 'Bis zur Abschlussnacht', es: 'Hasta la noche de graduación', tr: 'Mezuniyet gecesine kadar', it: 'Fino alla serata di laurea' },
    scheduleTitle: { en: 'Evening Schedule', ar: 'برنامج الحفل', fr: 'Programme', de: 'Programm', es: 'Programa', tr: 'Akşam Programı', it: 'Programma' },
    venueTitle: { en: 'The Venue', ar: 'مكان الحفل', fr: 'Le Lieu', de: 'Die Location', es: 'El Lugar', tr: 'Mekan', it: 'La Location' },
    venueName: { en: 'Grand Heritage Ballroom', ar: 'قاعة التراث الكبرى', fr: 'Salle Grand Héritage', de: 'Grand Heritage Saal', es: 'Salón Gran Patrimonio', tr: 'Grand Heritage Salonu', it: 'Sala Grand Heritage' },
    momentsTitle: { en: 'Celebration Highlights', ar: 'تفاصيل الاحتفال', fr: 'Moments Forts', de: 'Highlights', es: 'Destacados', tr: 'Kutlama Detayları', it: 'Momenti Speciali' },
    momentsSubtitle: { en: 'Honoring the journey and celebrating the future', ar: 'نحتفي بالرحلة وببداية مستقبل مشرق', fr: 'Honorer le parcours et fêter l’avenir', de: 'Die Reise ehren und die Zukunft feiern', es: 'Honrando el camino y celebrando el futuro', tr: 'Yolculuğu onurlandırıp geleceği kutluyoruz', it: 'Onorando il percorso e celebrando il futuro' },
    gratitudeTitle: { en: 'With Sincere Gratitude', ar: 'بكل الحب والامتنان', fr: 'Avec Sincère Gratitude', de: 'Mit Herzlichem Dank', es: 'Con Sincera Gratitud', tr: 'İçten Teşekkürlerimle', it: 'Con Sincera Gratitudine' },
    gratitudeText: { en: 'Thank you for supporting me every step of the way', ar: 'شكرًا لدعمكم لي في كل خطوة حتى هذه اللحظة', fr: 'Merci pour votre soutien à chaque étape', de: 'Danke für eure Unterstützung auf jedem Schritt', es: 'Gracias por apoyarme en cada paso del camino', tr: 'Her adımımda yanımda olduğunuz için teşekkürler', it: 'Grazie per avermi sostenuto in ogni passo' },
    rsvpMessage: { en: 'Congratulations on graduating! I will definitely be there to celebrate! 🎓✨', ar: 'ألف مبروك التخرج! يسعدني تأكيد حضوري ومشاركتك الفرحة 🎓✨', fr: 'Félicitations pour ton diplôme ! Je serai là ! 🎓✨', de: 'Herzlichen Glückwunsch zum Abschluss! Ich komme gerne! 🎓✨', es: '¡Felicidades por tu graduación! ¡Ahí estaré! 🎓✨', tr: 'Mezuniyetin kutlu olsun! Kesinlikle oradayım! 🎓✨', it: 'Congratulazioni per la laurea! Ci sarò sicuramente! 🎓✨' },
    monthYear: { en: 'July 2027', ar: 'يوليو ٢٠٢٧', fr: 'Juillet 2027', de: 'Juli 2027', es: 'Julio 2027', tr: 'Temmuz 2027', it: 'Luglio 2027' },
    displayDate: { en: 'Saturday, July 10, 2027', ar: 'السبت، ١٠ يوليو ٢٠٢٧', fr: 'Samedi 10 Juillet 2027', de: 'Samstag, 10. Juli 2027', es: 'Sábado, 10 de Julio de 2027', tr: '10 Temmuz 2027 Cumartesi', it: 'Sabato 10 Luglio 2027' },
    venueDate: { en: 'Saturday · 10 July 2027', ar: 'السبت · ١٠ يوليو ٢٠٢٧', fr: 'Samedi · 10 Juillet 2027', de: 'Samstag · 10. Juli 2027', es: 'Sábado · 10 Julio 2027', tr: 'Cumartesi · 10 Temmuz 2027', it: 'Sabato · 10 Luglio 2027' },
    displayTime: { en: '6:30 PM', ar: '٦:٣٠ مساءً', fr: '18h30', de: '18:30 Uhr', es: '6:30 PM', tr: '18:30', it: '18:30' },
    scheduleItems: [
      { meridiem: PM_MAP, title: { en: 'Photos & Reception', ar: 'التصوير واستقبال الضيوف', fr: 'Photos & Accueil', de: 'Fotos & Empfang', es: 'Fotos y Recepción', tr: 'Fotoğraf ve Karşılama', it: 'Foto e Ricevimento' }, note: { en: 'Cap & gown portraits at the garden courtyard', ar: 'صور التخرج التذكارية في ساحة الحديقة', fr: 'Portraits de remise de diplôme dans le jardin', de: 'Abschlussfotos im Gartenhof', es: 'Retratos de graduación en el jardín', tr: 'Bahçe avlusunda mezuniyet fotoğrafları', it: 'Foto di laurea nel cortile del giardino' } },
      { meridiem: PM_MAP, title: { en: 'Dinner & Celebration', ar: 'حفل العشاء والاحتفال', fr: 'Dîner & Célébration', de: 'Abendessen & Feier', es: 'Cena y Celebración', tr: 'Yemek ve Kutlama', it: 'Cena e Festa' }, note: { en: 'Speeches, dinner, and music all night', ar: 'عشاء وموسيقى واحتفال مع الأهل والأصدقاء', fr: 'Discours, dîner et musique toute la soirée', de: 'Reden, Dinner und Musik die ganze Nacht', es: 'Discursos, cena y música toda la noche', tr: 'Konuşmalar, yemek ve gece boyu müzik', it: 'Discorsi, cena e musica tutta la notte' } },
    ],
    momentItems: [
      { title: { en: 'Milestone Achieved', ar: 'إنجاز وفخر', fr: 'Grande Réussite', de: 'Meilenstein erreicht', es: 'Gran Logro', tr: 'Büyük Başarı', it: 'Traguardo Raggiunto' }, text: { en: 'Grateful for every late night and every supporter.', ar: 'امتنان كبير لكل من ساندني حتى هذه اللحظة.', fr: 'Reconnaissant pour chaque soutien.', de: 'Dankbar für jede Unterstützung.', es: 'Agradecido por cada apoyo recibido.', tr: 'Destek olan herkese sonsuz teşekkürler.', it: 'Grato per ogni sostegno ricevuto.' } },
      { title: { en: 'Dress Code', ar: 'أناقة الحفل', fr: 'Code Vestimentaire', de: 'Dresscode', es: 'Código de Vestimenta', tr: 'Kıyafet Kodu', it: 'Dress Code' }, text: { en: '', ar: '', fr: '', de: '', es: '', tr: '', it: '' }, dressCode: [{ text: { en: 'Smart Formal', ar: 'ملابس رسمية أنيقة', fr: 'Tenue Élégante', de: 'Festlich Elegant', es: 'Formal Elegante', tr: 'Şık Resmi', it: 'Elegante Formale' }, swatches: [{ en: 'Navy', ar: 'كحلي', fr: 'Marine', de: 'Marine', es: 'Azul Marino', tr: 'Lacivert', it: 'Blu Navy' }, { en: 'Gold', ar: 'ذهبي', fr: 'Or', de: 'Gold', es: 'Dorado', tr: 'Altın', it: 'Oro' }] }] },
      { title: { en: 'Celebrate Big', ar: 'ليلة للذكرى', fr: 'Grande Fête', de: 'Groß feiern', es: 'Celebrar en Grande', tr: 'Büyük Kutlama', it: 'Grande Festa' }, text: { en: 'Music, laughter, and proud memories together.', ar: 'موسيقى وذكريات لا تُنسى مع أغلى الناس.', fr: 'Musique, rires et beaux souvenirs.', de: 'Musik, Lachen und stolze Erinnerungen.', es: 'Música, risas y recuerdos inolvidables.', tr: 'Müzik, kahkaha ve gururlu anılar.', it: 'Musica, risate e ricordi indimenticabili.' } },
    ],
  },
  baby_shower: {
    heroKicker: { en: 'Welcome Little Miracle', ar: 'أهلاً بالمولود الجديد', fr: 'Bienvenue Bébé', de: 'Willkommen kleines Wunder', es: 'Bienvenido Bebé', tr: 'Hoş Geldin Bebek', it: 'Benvenuto Piccolo Miracolo' },
    envelopeHeroFormal: { en: 'Welcome our sweet', ar: 'شاركونا فرحة', fr: 'Accueillez notre', de: 'Willkommen kleines', es: 'Celebra la llegada', tr: 'Bebeğimize', it: 'Benvenuto al nostro' },
    envelopeHeroScript: { en: 'little one', ar: 'سبوع آدم', fr: 'petit trésor', de: 'Wunder', es: 'del bebé', tr: 'hoş geldiniz', it: 'piccolo amore' },
    inviteTitle: { en: 'Baby Celebration', ar: 'دعوة سبوع واستقبال مولود', fr: 'Fête de Naissance', de: 'Babyparty-Einladung', es: 'Celebración de Bebé', tr: 'Bebek Kutlaması', it: 'Festa di Benvenuto' },
    inviteSalutation: { en: 'Dear Family & Friends', ar: 'أهلنا وأحبابنا الأعزاء', fr: 'Chère Famille & Amis', de: 'Liebe Familie & Freunde', es: 'Querida Familia y Amigos', tr: 'Değerli Ailemiz ve Dostlarımız', it: 'Cara Famiglia e Amici' },
    inviteMessage: { en: 'A tiny miracle has arrived! We would love for you to join us in welcoming our newest little blessing.', ar: 'رزقنا الله بمولودنا الجديد، ويسعدنا دعوتكم لمشاركتنا فرحة استقباله والاحتفال بسبوعه معًا.', fr: 'Un petit miracle est arrivé ! Rejoignez-nous pour célébrer sa venue au monde.', de: 'Ein kleines Wunder ist angekommen! Feiert mit uns diesen besonderen Anlass.', es: '¡Ha llegado un pequeño milagro! Acompáñanos a darle la bienvenida.', tr: 'Küçük mucizemiz aramıza katıldı! Bu mutluluğu bizimle paylaşmaya davetlisiniz.', it: 'È arrivato un piccolo miracolo! Unitevi a noi per dargli il benvenuto.' },
    countdownKicker: { en: 'Sweet Celebration', ar: 'فرحة قريبة', fr: 'Douce Fête', de: 'Süße Feier', es: 'Dulce Celebración', tr: 'Tatlı Kutlama', it: 'Dolce Festa' },
    countdownTitle: { en: 'The Countdown', ar: 'العد التنازلي', fr: 'Compte à Rebours', de: 'Der Countdown', es: 'Cuenta Regresiva', tr: 'Geri Sayım', it: 'Conto alla Rovescia' },
    countdownSubtitle: { en: 'Until we welcome baby Adam', ar: 'حتى نحتفل بقدوم آدم', fr: 'Avant de célébrer bébé Adam', de: 'Bis wir Baby Adam feiern', es: 'Hasta celebrar al bebé Adam', tr: 'Adam bebeği kutlayana kadar', it: 'Fino a festeggiare il piccolo Adam' },
    scheduleTitle: { en: 'Afternoon Program', ar: 'برنامج الحفل', fr: 'Programme', de: 'Programm', es: 'Programa', tr: 'Program', it: 'Programma' },
    venueTitle: { en: 'The Garden', ar: 'مكان الحفل', fr: 'Le Jardin', de: 'Der Garten', es: 'El Jardín', tr: 'Bahçe', it: 'Il Giardino' },
    venueName: { en: 'Olive Garden Villa', ar: 'حديقة فيلا الزيتون', fr: 'Villa Jardin d’Olivier', de: 'Olivengarten Villa', es: 'Villa Jardín de Olivo', tr: 'Zeytin Bahçesi Villa', it: 'Villa Giardino degli Ulivi' },
    momentsTitle: { en: 'Little Joys', ar: 'لحظات دافئة', fr: 'Petits Bonheurs', de: 'Kleine Freuden', es: 'Pequeñas Alegrías', tr: 'Tatlı Anlar', it: 'Piccole Gioie' },
    momentsSubtitle: { en: 'Soft light, sweet treats, and warm wishes', ar: 'أجواء دافئة ودعوات جميلة لمولودنا', fr: 'Douceur, gourmandises et vœux chaleureux', de: 'Sanftes Licht, Süßes und liebe Wünsche', es: 'Luz suave, dulces y buenos deseos', tr: 'Sıcak atmosfer, ikramlar ve güzel dilekler', it: 'Luce soffusa, dolci e calorosi auguri' },
    gratitudeTitle: { en: 'With Love & Blessings', ar: 'بكل الحب والشكر', fr: 'Avec Amour', de: 'Mit Liebe & Segen', es: 'Con Amor y Bendiciones', tr: 'Sevgi ve Teşekkürle', it: 'Con Amore' },
    gratitudeText: { en: 'We are so grateful to share this joy with you', ar: 'سعداء جدًا بمشاركتكم فرحتنا بقدوم مولودنا', fr: 'Tellement heureux de partager cette joie avec vous', de: 'Wir freuen uns sehr, diese Freude mit euch zu teilen', es: 'Felices de compartir esta alegría contigo', tr: 'Bu sevinci sizinle paylaştığımız için çok mutluyuz', it: 'Felici di condividere questa gioia con voi' },
    rsvpMessage: { en: 'Congratulations on Baby Adam! Count me in for the celebration! 🍼💛', ar: 'ألف مبروك المولود آدم! يسعدني تأكيد حضوري لحفل السبوع 🍼💛', fr: 'Félicitations pour bébé Adam ! Je serai là ! 🍼💛', de: 'Herzlichen Glückwunsch zu Baby Adam! Ich komme gerne! 🍼💛', es: '¡Felicidades por el bebé Adam! ¡Cuenta conmigo! 🍼💛', tr: 'Adam bebek hayırlı olsun! Katılımımı onaylıyorum! 🍼💛', it: 'Auguri per il piccolo Adam! Ci sarò! 🍼💛' },
    monthYear: { en: 'August 2027', ar: 'أغسطس ٢٠٢٧', fr: 'Août 2027', de: 'August 2027', es: 'Agosto 2027', tr: 'Ağustos 2027', it: 'Agosto 2027' },
    displayDate: { en: 'Sunday, August 15, 2027', ar: 'الأحد، ١٥ أغسطس ٢٠٢٧', fr: 'Dimanche 15 Août 2027', de: 'Sonntag, 15. August 2027', es: 'Domingo, 15 de Agosto de 2027', tr: '15 Ağustos 2027 Pazar', it: 'Domenica 15 Agosto 2027' },
    venueDate: { en: 'Sunday · 15 August 2027', ar: 'الأحد · ١٥ أغسطس ٢٠٢٧', fr: 'Dimanche · 15 Août 2027', de: 'Sonntag · 15. August 2027', es: 'Domingo · 15 Agosto 2027', tr: 'Pazar · 15 Ağustos 2027', it: 'Domenica · 15 Agosto 2027' },
    displayTime: { en: '5:00 PM', ar: '٥:٠٠ مساءً', fr: '17h00', de: '17:00 Uhr', es: '5:00 PM', tr: '17:00', it: '17:00' },
    scheduleItems: [
      { meridiem: PM_MAP, title: { en: 'Warm Welcome & Sweets', ar: 'الاستقبال وتقديم الضيافة', fr: 'Accueil & Douceurs', de: 'Empfang & Süßes', es: 'Bienvenida y Dulces', tr: 'Karşılama ve İkram', it: 'Accoglienza e Dolci' }, note: { en: 'Garden tea, desserts, and photo corner', ar: 'ضيافة وحلويات وركن التصوير العائلي', fr: 'Thé au jardin, desserts et coin photo', de: 'Tee im Garten, Desserts & Fotoecke', es: 'Té en el jardín, postres y rincón de fotos', tr: 'Bahçe ikramları ve fotoğraf köşesi', it: 'Tè in giardino, dolci e angolo foto' } },
      { meridiem: PM_MAP, title: { en: 'Baby Ceremony & Wishes', ar: 'مراسم السبوع والتهاني', fr: 'Cérémonie & Vœux', de: 'Feier & Glückwünsche', es: 'Ceremonia y Deseos', tr: 'Kutlama ve Dilekler', it: 'Cerimonia e Auguri' }, note: { en: 'Songs, candles, and keepsake souvenirs', ar: 'أغاني السبوع وتوزيع الهدايا التذكارية', fr: 'Chansons, bougies et souvenirs', de: 'Lieder, Kerzen und Erinnerungsgeschenke', es: 'Canciones, velas y recuerdos', tr: 'Şarkılar, mumlar ve hediyelikler', it: 'Canzoni, candele e bomboniere' } },
    ],
    momentItems: [
      { title: { en: 'Our New Blessing', ar: 'أجمل رزق', fr: 'Notre Bonheur', de: 'Unser kleines Glück', es: 'Nuestra Bendición', tr: 'Yeni Mutluluğumuz', it: 'La Nostra Gioia' }, text: { en: 'Ten little fingers, ten little toes, endless love.', ar: 'الحمد لله على تمام النعمة وقدوم أغلى هدية.', fr: 'Un bonheur infini commence.', de: 'Endlose Liebe beginnt.', es: 'Un amor infinito comienza.', tr: 'Sonsuz bir sevgi başlıyor.', it: 'Inizia un amore infinito.' } },
      { title: { en: 'Soft Palette', ar: 'ألوان هادئة', fr: 'Couleurs Douces', de: 'Sanfte Farben', es: 'Paleta Suave', tr: 'Yumuşak Tonlar', it: 'Colori Tenui' }, text: { en: '', ar: '', fr: '', de: '', es: '', tr: '', it: '' }, dressCode: [{ text: { en: 'Pastel & Earth Tones', ar: 'ألوان ناعمة وهادئة', fr: 'Tons Pastel', de: 'Pastellfarben', es: 'Tonos Pastel', tr: 'Pastel Tonlar', it: 'Tonalità Pastello' }, swatches: [{ en: 'Sage', ar: 'أخضر هادئ', fr: 'Sauge', de: 'Salbei', es: 'Salvia', tr: 'Adaçayı', it: 'Salvia' }, { en: 'Cream', ar: 'كريمي', fr: 'Crème', de: 'Creme', es: 'Crema', tr: 'Krem', it: 'Crema' }] }] },
      { title: { en: 'Family Warmth', ar: 'فرحة العائلة', fr: 'Chaleur Familiale', de: 'Familienfreude', es: 'Calidez Familiar', tr: 'Aile Sıcaklığı', it: 'Calore Familiare' }, text: { en: 'Share your blessings and take home a keepsake.', ar: 'شاركونا الدعاء والذكريات الحلوة مع العائلة.', fr: 'Partagez vos vœux et repartez avec un souvenir.', de: 'Teilt eure Wünsche und nehmt ein Andenken mit.', es: 'Comparte tus bendiciones y llévate un recuerdo.', tr: 'Güzel dileklerinizi paylaşın ve bir hatıra alın.', it: 'Condividete gli auguri e portate a casa un ricordo.' } },
    ],
  },
  custom: {
    heroKicker: { en: 'Special Evening', ar: 'مناسبة خاصة', fr: 'Soirée Spéciale', de: 'Besonderer Abend', es: 'Velada Especial', tr: 'Özel Gece', it: 'Serata Speciale' },
    envelopeHeroFormal: { en: 'You are cordially', ar: 'يسعدنا ويشرفنا', fr: 'Vous êtes cordialement', de: 'Sie sind herzlich', es: 'Estás cordialmente', tr: 'Özel gecemize', it: 'Siete cordialmente' },
    envelopeHeroScript: { en: 'invited', ar: 'دعوتكم', fr: 'invités', de: 'eingeladen', es: 'invitado', tr: 'davetlisiniz', it: 'invitati' },
    inviteTitle: { en: 'You Are Cordially Invited', ar: 'دعوة خاصة', fr: 'Invitation Spéciale', de: 'Persönliche Einladung', es: 'Invitación Especial', tr: 'Özel Davetiye', it: 'Invito Speciale' },
    inviteSalutation: { en: 'Dear Esteemed Guests', ar: 'ضيوفنا الكرام', fr: 'Chers Invités', de: 'Liebe Gäste', es: 'Estimados Invitados', tr: 'Değerli Misafirlerimiz', it: 'Gentili Ospiti' },
    inviteMessage: { en: 'We are pleased to invite you to join us for an exclusive evening of celebration, fine dining, and distinguished company.', ar: 'يسرّنا دعوتكم لحضور هذه الأمسية الخاصة والاستمتاع بأجواء راقية وعشاء فاخر بصحبتكم.', fr: 'Nous avons le plaisir de vous inviter à une soirée d’exception, de gastronomie et de convivialité.', de: 'Wir freuen uns, Sie zu einem exklusiven Abend voller Genuss und guter Gesellschaft einzuladen.', es: 'Nos complace invitarte a una velada exclusiva de celebración y buena compañía.', tr: 'Seçkin bir kutlama ve akşam yemeği gecesine sizleri davet etmekten mutluluk duyarız.', it: 'Siamo lieti di invitarvi a una serata esclusiva di festa e ottima compagnia.' },
    countdownKicker: { en: 'Save The Evening', ar: 'موعدنا قريبًا', fr: 'À Bientôt', de: 'Bald soweit', es: 'Reserva la Noche', tr: 'Çok Yakında', it: 'A Presto' },
    countdownTitle: { en: 'The Countdown', ar: 'العد التنازلي', fr: 'Compte à Rebours', de: 'Der Countdown', es: 'Cuenta Regresiva', tr: 'Geri Sayım', it: 'Conto alla Rovescia' },
    countdownSubtitle: { en: 'Until the doors open', ar: 'حتى بداية الأمسية', fr: 'Avant l’ouverture', de: 'Bis zum Beginn', es: 'Hasta abrir las puertas', tr: 'Başlayana kadar', it: 'Fino all’apertura' },
    scheduleTitle: { en: 'Evening Agenda', ar: 'برنامج الأمسية', fr: 'Programme', de: 'Tagesordnung', es: 'Agenda', tr: 'Program', it: 'Programma' },
    venueTitle: { en: 'The Ballroom', ar: 'مكان الحفل', fr: 'La Salle de Bal', de: 'Der Ballsaal', es: 'El Salón', tr: 'Balo Salonu', it: 'La Sala' },
    venueName: { en: 'The Grand Palace Hall', ar: 'قاعة القصر الكبرى', fr: 'Grand Palais', de: 'Grand Palace Saal', es: 'Gran Salón Palacio', tr: 'Grand Palace Salonu', it: 'Gran Salone Palazzo' },
    momentsTitle: { en: 'Evening Highlights', ar: 'أبرز تفاصيل الأمسية', fr: 'Temps Forts', de: 'Highlights', es: 'Destacados', tr: 'Öne Çıkanlar', it: 'Momenti Salienti' },
    momentsSubtitle: { en: 'Refined ambiance, curated dining, and live music', ar: 'أجواء فاخرة وعشاء مميز وموسيقى حية', fr: 'Ambiance raffinée, dîner et musique live', de: 'Edles Ambiente, Dinner und Live-Musik', es: 'Ambiente refinado, cena y música en vivo', tr: 'Zarif atmosfer, özel yemek ve canlı müzik', it: 'Atmosfera raffinata, cena e musica dal vivo' },
    gratitudeTitle: { en: 'We Look Forward to Hosting You', ar: 'نتشرف بحضوركم', fr: 'Au Plaisir de Vous Recevoir', de: 'Wir freuen uns auf Sie', es: 'Será un Honor Recibirte', tr: 'Sizi Ağırlamaktan Onur Duyarız', it: 'Saremo Lieti di Ospitarvi' },
    gratitudeText: { en: 'We look forward to celebrating this special evening with you', ar: 'نتطلع بشوق للترحيب بكم ومشاركتكم هذه الأمسية', fr: 'Nous avons hâte de célébrer cette soirée avec vous', de: 'Wir freuen uns darauf, diesen Abend mit Ihnen zu feiern', es: 'Esperamos celebrar esta velada especial contigo', tr: 'Bu özel akşamı sizinle kutlamayı sabırsızlıkla bekliyoruz', it: 'Non vediamo l’ora di festeggiare questa serata con voi' },
    rsvpMessage: { en: 'Hello! I would love to confirm my attendance for the special evening! ✨', ar: 'أهلاً بكم! يسعدني تأكيد حضوري للأمسية الخاصة ✨', fr: 'Bonjour ! Je confirme ma présence à la soirée ✨', de: 'Hallo! Ich bestätige gerne meine Teilnahme ✨', es: '¡Hola! Confirmo mi asistencia a la velada ✨', tr: 'Merhaba! Özel geceye katılımımı onaylıyorum ✨', it: 'Ciao! Confermo la mia presenza alla serata ✨' },
    monthYear: { en: 'November 2027', ar: 'نوفمبر ٢٠٢٧', fr: 'Novembre 2027', de: 'November 2027', es: 'Noviembre 2027', tr: 'Kasım 2027', it: 'Novembre 2027' },
    displayDate: { en: 'Saturday, November 20, 2027', ar: 'السبت، ٢٠ نوفمبر ٢٠٢٧', fr: 'Samedi 20 Novembre 2027', de: 'Samstag, 20. November 2027', es: 'Sábado, 20 de Noviembre de 2027', tr: '20 Kasım 2027 Cumartesi', it: 'Sabato 20 Novembre 2027' },
    venueDate: { en: 'Saturday · 20 November 2027', ar: 'السبت · ٢٠ نوفمبر ٢٠٢٧', fr: 'Samedi · 20 Novembre 2027', de: 'Samstag · 20. November 2027', es: 'Sábado · 20 Noviembre 2027', tr: 'Cumartesi · 20 Kasım 2027', it: 'Sabato · 20 Novembre 2027' },
    displayTime: { en: '8:00 PM', ar: '٨:٠٠ مساءً', fr: '20h00', de: '20:00 Uhr', es: '8:00 PM', tr: '20:00', it: '20:00' },
    scheduleItems: [
      { meridiem: PM_MAP, title: { en: 'Red Carpet Reception', ar: 'الاستقبال والترحيب بالضيوف', fr: 'Accueil Tapis Rouge', de: 'Empfang', es: 'Recepción', tr: 'Karşılama', it: 'Accoglienza' }, note: { en: 'Welcome drinks in the grand foyer', ar: 'استقبال الضيوف في البهو الرئيسي', fr: 'Verre de bienvenue dans le grand foyer', de: 'Empfang im großen Foyer', es: 'Cóctel en el vestíbulo principal', tr: 'Ana fuayede hoş geldiniz ikramları', it: 'Aperitivo nel foyer principale' } },
      { meridiem: PM_MAP, title: { en: 'Gala Dinner & Live Performance', ar: 'حفل العشاء والفقرة الموسيقية', fr: 'Dîner de Gala & Concert', de: 'Galadinner & Live-Musik', es: 'Cena de Gala y Música', tr: 'Gala Yemeği ve Canlı Müzik', it: 'Cena di Gala e Musica' }, note: { en: 'Main chandelier ballroom', ar: 'في القاعة الرئيسية الكبرى', fr: 'Dans la grande salle de bal', de: 'Im großen Ballsaal', es: 'En el salón principal', tr: 'Ana balo salonunda', it: 'Nel salone principale' } },
    ],
    momentItems: [
      { title: { en: 'Distinguished Gathering', ar: 'أمسية استثنائية', fr: 'Soirée d’Exception', de: 'Exklusiver Abend', es: 'Encuentro Distinguido', tr: 'Seçkin Buluşma', it: 'Serata Esclusiva' }, text: { en: 'An unforgettable night of elegance and connection.', ar: 'ليلة راقية تجمع نخبة من الأحبة والضيوف.', fr: 'Une nuit inoubliable d’élégance.', de: 'Eine unvergessliche Nacht voller Eleganz.', es: 'Una noche inolvidable de elegancia.', tr: 'Zarafet dolu unutulmaz bir gece.', it: 'Una notte indimenticabile di eleganza.' } },
      { title: { en: 'Dress Code', ar: 'قواعد الملابس', fr: 'Code Vestimentaire', de: 'Dresscode', es: 'Código de Vestimenta', tr: 'Kıyafet Kodu', it: 'Dress Code' }, text: { en: '', ar: '', fr: '', de: '', es: '', tr: '', it: '' }, dressCode: [{ text: { en: 'Black Tie / Formal', ar: 'رسمي فاخر', fr: 'Tenue de Gala', de: 'Black Tie / Festlich', es: 'Etiqueta Rigurosa', tr: 'Smokin / Resmi', it: 'Black Tie / Formale' }, swatches: [{ en: 'Black', ar: 'أسود', fr: 'Noir', de: 'Schwarz', es: 'Negro', tr: 'Siyah', it: 'Nero' }, { en: 'Emerald', ar: 'زمردي', fr: 'Émeraude', de: 'Smaragd', es: 'Esmeralda', tr: 'Zümrüt', it: 'Smeraldo' }] }] },
      { title: { en: 'Live Quartet', ar: 'موسيقى حية', fr: 'Quatuor Live', de: 'Live-Quartett', es: 'Cuarteto en Vivo', tr: 'Canlı Müzik', it: 'Quartetto dal Vivo' }, text: { en: 'Classic melodies throughout dinner and celebration.', ar: 'مقطوعات موسيقية راقية طوال الأمسية.', fr: 'Mélodies classiques tout au long de la soirée.', de: 'Klassische Klänge während des Abends.', es: 'Melodías clásicas durante toda la velada.', tr: 'Akşam boyu seçkin canlı melodiler.', it: 'Melodie classiche per tutta la serata.' } },
    ],
  },
};
