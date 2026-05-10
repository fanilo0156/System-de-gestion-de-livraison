import { createContext, useEffect, useState } from "react";
import commonTranslations from "../i18n/common.translations";

export const LanguageContext = createContext();

function getInitialLanguage() {
  return localStorage.getItem("language") || "fr";
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(getInitialLanguage);

  useEffect(() => {
    localStorage.setItem("language", language);
  }, [language]);

  const t = commonTranslations[language] || commonTranslations.fr;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}