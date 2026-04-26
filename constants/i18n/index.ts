import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';

import fr from './locales/fr.json';
import en from './locales/en.json';

const resources = {
  fr: { translation: fr },
  en: { translation: en },
};

// Détecte la langue du device (fr ou en par défaut)
const deviceLang = Localization.getLocales()[0]?.languageCode ?? 'fr';
const defaultLang = ['fr', 'en'].includes(deviceLang) ? deviceLang : 'fr';

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: defaultLang,
    fallbackLng: 'fr',
    interpolation: { escapeValue: false },
  });

export default i18n;