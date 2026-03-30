import { create } from 'zustand'
import type { Language, Run } from '../types'

const DRAFT_KEY = 'cf_draft'

interface EditorState {
  language: Language | null; code: string; stdin: string; fontSize: number
  theme: 'vs-dark' | 'light'; currentRun: Run | null; isRunning: boolean; languages: Language[]
  setLanguage: (lang: Language) => void; setCode: (code: string) => void
  setStdin: (stdin: string) => void; setFontSize: (size: number) => void
  toggleTheme: () => void
  setCurrentRun: (run: Run | null | ((prev: Run | null) => Run | null)) => void
  setIsRunning: (v: boolean) => void; setLanguages: (langs: Language[]) => void
  saveDraft: () => void; loadDraft: () => void; resetCode: () => void
}

export const useEditorStore = create<EditorState>((set, get) => ({
  language: null, code: '', stdin: '', fontSize: 14, theme: 'vs-dark',
  currentRun: null, isRunning: false, languages: [],
  setLanguage: (lang) => set({ language: lang, code: lang.template, currentRun: null }),
  setCode: (code) => set({ code }),
  setStdin: (stdin) => set({ stdin }),
  setFontSize: (fontSize) => set({ fontSize }),
  toggleTheme: () => set((s) => ({ theme: s.theme === 'vs-dark' ? 'light' : 'vs-dark' })),
  setIsRunning: (isRunning) => set({ isRunning }),
  setLanguages: (languages) => set({ languages }),
  setCurrentRun: (runOrFn) => {
    if (typeof runOrFn === 'function') set((state) => ({ currentRun: runOrFn(state.currentRun) }))
    else set({ currentRun: runOrFn })
  },
  saveDraft: () => {
    const { language, code, stdin } = get()
    if (language) localStorage.setItem(DRAFT_KEY, JSON.stringify({ languageKey: language.key, code, stdin }))
  },
  loadDraft: () => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY)
      if (!raw) return
      const { languageKey, code, stdin } = JSON.parse(raw)
      const lang = get().languages.find((l) => l.key === languageKey)
      if (lang) set({ language: lang, code, stdin })
    } catch {}
  },
  resetCode: () => { const { language } = get(); if (language) set({ code: language.template }) },
}))
