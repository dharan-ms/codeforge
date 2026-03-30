import { useEffect, useRef } from 'react'
import toast from 'react-hot-toast'
import { FALLBACK_LANGUAGES } from '../config/fallbackLanguages'
import { languageApi } from '../services/api'
import { useEditorStore } from '../store/editorStore'

export function useLanguages() {
  const { setLanguages, setLanguage, loadDraft, languages } = useEditorStore()
  const fetchedRef = useRef(false)

  const applyLanguageList = (data: typeof FALLBACK_LANGUAGES) => {
    setLanguages(data)
    if (data.length === 0) return
    const draft = localStorage.getItem('cf_draft')
    if (draft) {
      try {
        const { languageKey } = JSON.parse(draft)
        const lang = data.find((l) => l.key === languageKey)
        if (lang) {
          setLanguage(lang)
          loadDraft()
          return
        }
      } catch {
        // ignore invalid draft JSON
      }
    }
    const python = data.find((l) => l.key === 'python') ?? data[0]
    setLanguage(python)
  }

  useEffect(() => {
    if (fetchedRef.current) return
    fetchedRef.current = true

    languageApi
      .list()
      .then(({ data }) => {
        if (data.length === 0) {
          applyLanguageList(FALLBACK_LANGUAGES)
          toast.error('API returned no languages. Loaded local fallback list.')
          return
        }
        applyLanguageList(data)
      })
      .catch(() => {
        applyLanguageList(FALLBACK_LANGUAGES)
        toast.error('API is unreachable. Loaded local fallback languages.')
      })
  }, [setLanguages, setLanguage, loadDraft])

  return { languages }
}
