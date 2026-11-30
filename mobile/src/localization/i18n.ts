import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import ta from './ta.json';

const resources = {
  en: { translation: en },
  ta: { translation: ta },
};

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });
}

export const setLanguage = (lang: 'en' | 'ta') => {
  return i18n.changeLanguage(lang);
};

export default i18n;
