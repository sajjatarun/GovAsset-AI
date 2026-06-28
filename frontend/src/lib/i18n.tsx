import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

export type Language = "en" | "kn" | "hi";

const resources: Record<Language, Record<string, string>> = {
  en: {
    "nav.executive": "Executive",
    "nav.assets": "Assets",
    "nav.gis": "GIS",
    "nav.route": "Route Advisory",
    "nav.complaints": "Complaints",
    "nav.operations": "Operations",
    "nav.documents": "Documents",
    "nav.ai": "AI",
    "nav.citizen": "Citizen",
    "nav.audit": "Audit",
    "auth.signOut": "Sign out",
    "route.source": "Source",
    "route.destination": "Destination",
    "route.analyze": "Analyze Route",
    "route.health": "Route Health",
    "route.risk": "Route Risk",
    "route.delay": "Estimated Delay",
    "route.assets": "Affected Assets",
    "route.alerts": "Critical Alerts",
    "route.noAlerts": "No critical route alerts",
    "route.alternative": "Alternative Route",
    "route.summary": "Infrastructure Summary"
  },
  kn: {
    "nav.executive": "ಕಾರ್ಯನಿರ್ವಾಹಕ",
    "nav.assets": "ಆಸ್ತಿಗಳು",
    "nav.gis": "ಜಿಐಎಸ್",
    "nav.route": "ಮಾರ್ಗ ಸಲಹೆ",
    "nav.complaints": "ದೂರುಗಳು",
    "nav.operations": "ಕಾರ್ಯಾಚರಣೆಗಳು",
    "nav.documents": "ದಾಖಲೆಗಳು",
    "nav.ai": "ಎಐ",
    "nav.citizen": "ನಾಗರಿಕ",
    "nav.audit": "ಆಡಿಟ್",
    "auth.signOut": "ಸೈನ್ ಔಟ್",
    "route.source": "ಮೂಲ ಸ್ಥಳ",
    "route.destination": "ಗಮ್ಯಸ್ಥಾನ",
    "route.analyze": "ಮಾರ್ಗ ವಿಶ್ಲೇಷಿಸಿ",
    "route.health": "ಮಾರ್ಗ ಆರೋಗ್ಯ",
    "route.risk": "ಮಾರ್ಗ ಅಪಾಯ",
    "route.delay": "ಅಂದಾಜು ವಿಳಂಬ",
    "route.assets": "ಪ್ರಭಾವಿತ ಆಸ್ತಿಗಳು",
    "route.alerts": "ಗಂಭೀರ ಎಚ್ಚರಿಕೆಗಳು",
    "route.noAlerts": "ಗಂಭೀರ ಮಾರ್ಗ ಎಚ್ಚರಿಕೆಗಳಿಲ್ಲ",
    "route.alternative": "ಪರ್ಯಾಯ ಮಾರ್ಗ",
    "route.summary": "ಮೂಲಸೌಕರ್ಯ ಸಾರಾಂಶ"
  },
  hi: {
    "nav.executive": "कार्यकारी",
    "nav.assets": "संपत्तियां",
    "nav.gis": "जीआईएस",
    "nav.route": "मार्ग सलाह",
    "nav.complaints": "शिकायतें",
    "nav.operations": "संचालन",
    "nav.documents": "दस्तावेज",
    "nav.ai": "एआई",
    "nav.citizen": "नागरिक",
    "nav.audit": "ऑडिट",
    "auth.signOut": "साइन आउट",
    "route.source": "स्रोत",
    "route.destination": "गंतव्य",
    "route.analyze": "मार्ग विश्लेषण",
    "route.health": "मार्ग स्वास्थ्य",
    "route.risk": "मार्ग जोखिम",
    "route.delay": "अनुमानित देरी",
    "route.assets": "प्रभावित संपत्तियां",
    "route.alerts": "महत्वपूर्ण चेतावनी",
    "route.noAlerts": "कोई महत्वपूर्ण मार्ग चेतावनी नहीं",
    "route.alternative": "वैकल्पिक मार्ग",
    "route.summary": "आधारभूत संरचना सारांश"
  }
};

const I18nContext = createContext<{ language: Language; setLanguage: (language: Language) => void; t: (key: string) => string } | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => (localStorage.getItem("pap.language") as Language) || "en");
  const value = useMemo(() => ({
    language,
    setLanguage: (next: Language) => {
      localStorage.setItem("pap.language", next);
      setLanguageState(next);
    },
    t: (key: string) => resources[language][key] ?? resources.en[key] ?? key
  }), [language]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n must be used inside I18nProvider");
  return value;
}
