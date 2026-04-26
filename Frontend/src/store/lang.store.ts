import { create } from 'zustand'
import i18n from '../i18n/i18n'

type Lang = 'en' | 'ar'

interface LangStore {
  lang: Lang
  setLang: (lang: Lang) => void
}

export const useLangStore = create<LangStore>((set) => ({
  lang: (localStorage.getItem('lang') as Lang) ?? 'en',
  setLang: (lang) => {
    localStorage.setItem('lang', lang)
    i18n.changeLanguage(lang)
    set({ lang })
  },
}))
