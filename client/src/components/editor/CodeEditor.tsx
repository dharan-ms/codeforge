import Editor, { type OnMount } from '@monaco-editor/react'
import { useRef } from 'react'
import { useEditorStore } from '../../store/editorStore'

const LANG_MAP: Record<string, string> = {
  python: 'python', javascript: 'javascript', typescript: 'typescript',
  c: 'c', cpp: 'cpp', java: 'java', go: 'go', rust: 'rust',
  csharp: 'csharp', php: 'php', ruby: 'ruby', kotlin: 'kotlin',
  swift: 'swift', bash: 'shell',
}

interface Props { onRun: () => void }

export default function CodeEditor({ onRun }: Props) {
  const { language, code, setCode, fontSize, theme } = useEditorStore()
  const editorRef = useRef<any>(null)

  const handleMount: OnMount = (editor) => {
    editorRef.current = editor
    // Ctrl/Cmd+Enter to run
    editor.addCommand(
      // eslint-disable-next-line no-bitwise
      (window as any).monaco.KeyMod.CtrlCmd | (window as any).monaco.KeyCode.Enter,
      onRun,
    )
    editor.focus()
  }

  return (
    <div className="h-full w-full overflow-hidden">
      <Editor
        height="100%"
        language={LANG_MAP[language?.key ?? ''] ?? 'plaintext'}
        value={code}
        theme={theme}
        onChange={(v) => setCode(v ?? '')}
        onMount={handleMount}
        options={{
          fontSize,
          fontFamily: '"IBM Plex Mono", "Fira Code", monospace',
          fontLigatures: true,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          lineNumbers: 'on',
          renderLineHighlight: 'gutter',
          padding: { top: 12, bottom: 12 },
          tabSize: 2,
          wordWrap: 'on',
          smoothScrolling: true,
          cursorBlinking: 'smooth',
          automaticLayout: true,
        }}
      />
    </div>
  )
}
