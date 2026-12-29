export type Locale = 'en' | 'hi' | 'ml';

export const SUPPORTED_LOCALES: { code: Locale; label: string; nativeLabel: string }[] = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'ml', label: 'Malayalam', nativeLabel: 'മലയാളം' },
];

export const FUTURE_LOCALES = [
  'ta', 'kn', 'te', 'bn', 'mr', 'gu', 'pa', 'or',
] as const;

export interface Dictionary {
  nav: {
    home: string;
    findFood: string;
    today: string;
    nearby: string;
    browseLocation: string;
    submitListing: string;
    login: string;
    dashboard: string;
    admin: string;
  };
  hero: {
    headline: string;
    description: string;
    searchPlaceholder: string;
    dateLabel: string;
    searchButton: string;
    useLocation: string;
    locating: string;
  };
  sections: {
    availableToday: string;
    dailyLocations: string;
    popularCities: string;
    recentlyAdded: string;
    browseByState: string;
    howItWorks: string;
    contributeTitle: string;
    contributeDesc: string;
    contributeCta: string;
    viewAll: string;
  };
  listing: {
    viewDetails: string;
    openMaps: string;
    verified: string;
    unverified: string;
    pending: string;
    expired: string;
    availableNow: string;
    availableToday: string;
    upcoming: string;
    scheduledToday: string;
    daily: string;
    recurring: string;
    oneTime: string;
    lastUpdated: string;
    reportIssue: string;
  };
  empty: {
    noListingsYet: string;
    shareFirst: string;
  };
  footer: {
    mission: string;
    about: string;
    howItWorks: string;
    contact: string;
    privacy: string;
    terms: string;
    guidelines: string;
    freeNote: string;
  };
}

export const dictionaries: Record<Locale, Dictionary> = {
  en: {
    nav: {
      home: 'Home',
      findFood: 'Find Food',
      today: 'Today',
      nearby: 'Nearby',
      browseLocation: 'Browse by Location',
      submitListing: 'Submit a Listing',
      login: 'Login',
      dashboard: 'Dashboard',
      admin: 'Admin',
    },
    hero: {
      headline: 'Find Free Food Near You',
      description:
        'Discover Annadanam, Langar, Bhandara and community food services across India. Find a location, check availability and navigate there.',
      searchPlaceholder: 'City, locality or PIN code',
      dateLabel: 'Date',
      searchButton: 'Search',
      useLocation: 'Use current location',
      locating: 'Finding location...',
    },
    sections: {
      availableToday: 'Food Available Today',
      dailyLocations: 'Daily Food Distribution Locations',
      popularCities: 'Popular Cities',
      recentlyAdded: 'Recently Added Listings',
      browseByState: 'Browse by State',
      howItWorks: 'How the Platform Works',
      contributeTitle: 'Know a Free Food Location?',
      contributeDesc:
        'Help travellers, families, and neighbours find a meal. Submitting a listing is completely free and takes less than two minutes.',
      contributeCta: 'Submit a Location',
      viewAll: 'View all',
    },
    listing: {
      viewDetails: 'View details',
      openMaps: 'Directions',
      verified: 'Verified',
      unverified: 'Unverified',
      pending: 'Pending review',
      expired: 'Expired',
      availableNow: 'Open now',
      availableToday: 'Available today',
      upcoming: 'Upcoming',
      scheduledToday: 'Earlier today',
      daily: 'Daily',
      recurring: 'Recurring',
      oneTime: 'One-time',
      lastUpdated: 'Updated',
      reportIssue: 'Report an issue',
    },
    empty: {
      noListingsYet: 'No active listings matched your search yet.',
      shareFirst: 'Be the first to share a free food location in this area.',
    },
    footer: {
      mission: 'A free, community-driven public utility for finding free meals across India.',
      about: 'About',
      howItWorks: 'How It Works',
      contact: 'Contact',
      privacy: 'Privacy Policy',
      terms: 'Terms',
      guidelines: 'Listing Guidelines',
      freeNote: 'Always free for people searching for food and for contributors.',
    },
  },
  hi: {
    nav: {
      home: 'होम',
      findFood: 'भोजन खोजें',
      today: 'आज उपलब्ध',
      nearby: 'आस-पास',
      browseLocation: 'स्थान अनुसार खोजें',
      submitListing: 'स्थान जोड़ें',
      login: 'लॉगिन',
      dashboard: 'डैशबोर्ड',
      admin: 'एडमिन',
    },
    hero: {
      headline: 'अपने पास निःशुल्क भोजन खोजें',
      description:
        'भारत भर में अन्नदानम, लंगर, भंडारा और सामुदायिक भोजन सेवाएं खोजें। स्थान देखें, समय जांचें और मानचित्र पर रास्ता पाएं।',
      searchPlaceholder: 'शहर, क्षेत्र या पिन कोड',
      dateLabel: 'तारीख',
      searchButton: 'खोजें',
      useLocation: 'मेरा वर्तमान स्थान उपयोग करें',
      locating: 'स्थान खोज रहे हैं...',
    },
    sections: {
      availableToday: 'आज उपलब्ध भोजन',
      dailyLocations: 'दैनिक भोजन वितरण स्थान',
      popularCities: 'प्रमुख शहर',
      recentlyAdded: 'हाल ही में जोड़े गए स्थान',
      browseByState: 'राज्य अनुसार देखें',
      howItWorks: 'यह प्लेटफ़ॉर्म कैसे काम करता है',
      contributeTitle: 'क्या आप किसी निःशुल्क भोजन स्थान को जानते हैं?',
      contributeDesc:
        'यात्रियों, परिवारों और जरूरतमंद लोगों की मदद करें। नया स्थान जोड़ना पूरी तरह निःशुल्क है।',
      contributeCta: 'स्थान जोड़ें',
      viewAll: 'सभी देखें',
    },
    listing: {
      viewDetails: 'विवरण देखें',
      openMaps: 'Google Maps',
      verified: 'सत्यापित',
      unverified: 'असत्यापित',
      pending: 'समीक्षाधीन',
      expired: 'समाप्त',
      availableNow: 'अभी खुला है',
      availableToday: 'आज उपलब्ध',
      upcoming: 'आगामी',
      scheduledToday: 'आज पहले हुआ',
      daily: 'दैनिक',
      recurring: 'नियमित',
      oneTime: 'एक बार',
      lastUpdated: 'अद्यतन',
      reportIssue: 'समस्या की रिपोर्ट करें',
    },
    empty: {
      noListingsYet: 'आपकी खोज के लिए अभी कोई सक्रिय स्थान उपलब्ध नहीं है।',
      shareFirst: 'इस क्षेत्र में पहला निःशुल्क भोजन स्थान जोड़ें।',
    },
    footer: {
      mission: 'भारत भर में निःशुल्क भोजन खोजने के लिए एक सामुदायिक जन-सेवा।',
      about: 'परिचय',
      howItWorks: 'कैसे काम करता है',
      contact: 'संपर्क',
      privacy: 'गोपनीयता नीति',
      terms: 'शर्तें',
      guidelines: 'लिस्टिंग दिशानिर्देश',
      freeNote: 'भोजन खोजने वालों और योगदानकर्ताओं के लिए हमेशा निःशुल्क।',
    },
  },
  ml: {
    nav: {
      home: 'ഹോം',
      findFood: 'ഭക്ഷണം കണ്ടെത്തുക',
      today: 'ഇന്ന് ലഭ്യം',
      nearby: 'അടുത്ത്',
      browseLocation: 'സ്ഥലം തിരഞ്ഞെടുക്കുക',
      submitListing: 'സ്ഥലം ചേർക്കുക',
      login: 'ലോഗിൻ',
      dashboard: 'ഡാഷ്‌ബോർഡ്',
      admin: 'അഡ്മിൻ',
    },
    hero: {
      headline: 'നിങ്ങൾക്ക് അടുത്ത് സൗജന്യ ഭക്ഷണം കണ്ടെത്തുക',
      description:
        'ഇന്ത്യയിലുടനീളമുള്ള അന്നദാനം, ലംഗർ, ഭണ്ഡാര, കമ്മ്യൂണിറ്റി കിച്ചൺ സേവനങ്ങൾ കണ്ടെത്തുക. സമയം പരിശോധിച്ച് വഴി അറിയാം.',
      searchPlaceholder: 'നഗരം, സ്ഥലം അല്ലെങ്കിൽ പിൻ കോഡ്',
      dateLabel: 'തീയതി',
      searchButton: 'തിരയുക',
      useLocation: 'നിലവിലെ ലൊക്കേഷൻ ഉപയോഗിക്കുക',
      locating: 'ലൊക്കേഷൻ കണ്ടെത്തുന്നു...',
    },
    sections: {
      availableToday: 'ഇന്ന് ഭക്ഷണം ലഭ്യമായ സ്ഥലങ്ങൾ',
      dailyLocations: 'ദിവസേനയുള്ള ഭക്ഷണ വിതരണ കേന്ദ്രങ്ങൾ',
      popularCities: 'പ്രധാന നഗരങ്ങൾ',
      recentlyAdded: 'പുതുതായി ചേർത്തവ',
      browseByState: 'സംസ്ഥാനം അനുസരിച്ച് കാണുക',
      howItWorks: 'ഇത് എങ്ങനെ പ്രവർത്തിക്കുന്നു',
      contributeTitle: 'സൗജന്യ ഭക്ഷണ കേന്ദ്രം അറിയാമോ?',
      contributeDesc:
        'യാത്രക്കാർക്കും ആവശ്യമുള്ളവർക്കും സഹായമാകട്ടെ. വിവരങ്ങൾ ചേർക്കുന്നത് പൂർണ്ണമായും സൗജന്യമാണ്.',
      contributeCta: 'സ്ഥലം ചേർക്കുക',
      viewAll: 'എല്ലാം കാണുക',
    },
    listing: {
      viewDetails: 'വിശദാംശങ്ങൾ',
      openMaps: 'Google Maps',
      verified: 'സ്ഥിരീകരിച്ചത്',
      unverified: 'സ്ഥിരീകരിക്കാത്തത്',
      pending: 'പരിശോധനയിൽ',
      expired: 'കാലഹരണപ്പെട്ടു',
      availableNow: 'ഇപ്പോൾ ലഭ്യം',
      availableToday: 'ഇന്ന് ലഭ്യം',
      upcoming: 'വരാനിരിക്കുന്നത്',
      scheduledToday: 'ഇന്ന് നേരത്തെ',
      daily: 'ദിവസേന',
      recurring: 'പതിവായി',
      oneTime: 'ഒരിക്കൽ മാത്രം',
      lastUpdated: 'പുതുക്കിയത്',
      reportIssue: 'വിവരം റിപ്പോർട്ട് ചെയ്യുക',
    },
    empty: {
      noListingsYet: 'നിങ്ങളുടെ തിരയലിന് നിലവിൽ വിവരങ്ങളൊന്നും ലഭ്യമല്ല.',
      shareFirst: 'ഈ പ്രദേശത്തെ ആദ്യ സൗജന്യ ഭക്ഷണ കേന്ദ്രം ചേർക്കുക.',
    },
    footer: {
      mission: 'ഇന്ത്യയിലുടനീളം സൗജന്യ ഭക്ഷണം കണ്ടെത്താനുള്ള ഒരു പൊതുജന സേവനം.',
      about: 'ഞങ്ങളെക്കുറിച്ച്',
      howItWorks: 'പ്രവർത്തന രീതി',
      contact: 'ബന്ധപ്പെടുക',
      privacy: 'സ്വകാര്യതാ നയം',
      terms: 'നിബന്ധനകൾ',
      guidelines: 'മാർഗ്ഗനിർദ്ദേശങ്ങൾ',
      freeNote: 'ഭക്ഷണം തിരയുന്നവർക്കും വിവരങ്ങൾ ചേർക്കുന്നവർക്കും എന്നും സൗജന്യം.',
    },
  },
};

export function getDictionary(locale?: string): { locale: Locale; t: Dictionary } {
  const normalized: Locale =
    locale === 'hi' || locale === 'ml' ? locale : 'en';
  return { locale: normalized, t: dictionaries[normalized] };
}
