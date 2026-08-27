import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import translationEN from './locales/en/translation.json';
import translationMR from './locales/mr/translation.json';

const savedLanguage = localStorage.getItem('travelsync_lang') || 'en';

const resources = {
  en: {
    translation: translationEN
  },
  mr: {
    translation: translationMR
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: savedLanguage,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

// Automatically save language changes to localStorage
i18n.on('languageChanged', (lng) => {
  localStorage.setItem('travelsync_lang', lng);
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lng;
  }
});

// Set initial document lang
if (typeof document !== 'undefined') {
  document.documentElement.lang = savedLanguage;
}

export default i18n;
