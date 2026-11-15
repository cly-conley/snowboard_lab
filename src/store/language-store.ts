import { create } from 'zustand'
import { UI_STRINGS, type UIStrings } from '../i18n/ui'

export type Language = 'en' | 'zh-TW'

const STORAGE_KEY = 'snowboard_lab_lang_v1'

function applyDocumentLang(lang: Language): void {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang === 'zh-TW' ? 'zh-Hant' : 'en'
  }
}

function loadInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === 'en' || saved === 'zh-TW') {
      applyDocumentLang(saved)
      return saved
    }
  } catch {
    // Ignore storage access errors in restricted/headless contexts
  }
  applyDocumentLang('en')
  return 'en'
}

function saveLanguage(lang: Language): void {
  applyDocumentLang(lang)
  try {
    window.localStorage.setItem(STORAGE_KEY, lang)
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

interface LanguageStoreState {
  language: Language
  setLanguage: (lang: Language) => void
  toggleLanguage: () => void
}

export const useLanguageStore = create<LanguageStoreState>((set) => ({
  language: loadInitialLanguage(),

  setLanguage: (lang) => {
    saveLanguage(lang)
    set({ language: lang })
  },

  toggleLanguage: () =>
    set((state) => {
      const next: Language = state.language === 'en' ? 'zh-TW' : 'en'
      saveLanguage(next)
      return { language: next }
    }),
}))

export function useI18n(): {
  language: Language
  setLanguage: (lang: Language) => void
  toggleLanguage: () => void
  t: UIStrings
} {
  const language = useLanguageStore((s) => s.language)
  const setLanguage = useLanguageStore((s) => s.setLanguage)
  const toggleLanguage = useLanguageStore((s) => s.toggleLanguage)

  return {
    language,
    setLanguage,
    toggleLanguage,
    t: UI_STRINGS[language],
  }
}
