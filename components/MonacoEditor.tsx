'use client'

import { useEffect, useRef } from 'react'
import Editor from '@monaco-editor/react'

interface MonacoEditorProps {
  language: string
  value: string
  onChange: (value: string) => void
}

export default function MonacoEditor({ language, value, onChange }: MonacoEditorProps) {
  const editorRef = useRef<any>(null)

  const handleEditorDidMount = (editor: any) => {
    editorRef.current = editor

    // Set editor options
    editor.updateOptions({
      minimap: { enabled: false },
      fontSize: 14,
      lineNumbers: 'on' as const,
      scrollBeyondLastLine: false,
      automaticLayout: true,
      tabSize: 2,
    })
  }

  return (
    <div className="rounded-lg overflow-hidden border border-slate-700">
      <Editor
        height="500px"
        language={language}
        value={value}
        onChange={(value) => onChange(value || '')}
        onMount={handleEditorDidMount}
        theme="vs-dark"
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          lineNumbers: 'on',
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 2,
        }}
      />
    </div>
  )
}
