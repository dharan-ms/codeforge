import { useEditorStore } from '../../store/editorStore'
import type { Language } from '../../types'

export default function LanguageSelector() {
  const { language, languages, setLanguage } = useEditorStore()
  const isLoading = languages.length === 0

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const lang = languages.find((l) => l.key === e.target.value)
    if (lang) setLanguage(lang)
  }

  return (
    <div className="relative">
      <select
        aria-label="Select language"
        value={language?.key ?? ''}
        onChange={handleChange}
        className="bg-surface-800 border border-surface-600 text-surface-100 text-sm rounded-md px-3 py-1.5
                   focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent cursor-pointer
                   hover:border-surface-500 transition-colors font-mono min-w-[180px]"
      >
        {!language && (
          <option value="" disabled>
            {isLoading ? 'Loading languages...' : 'Select language...'}
          </option>
        )}
        {languages.map((l: Language) => (
          <option key={l.key} value={l.key}>{l.name}</option>
        ))}
      </select>
      {language && <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-surface-500">{language.key}</span>}
    </div>
  )
}
