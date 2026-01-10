export interface Snippet {
  id: string
  user_id: string
  title: string
  code: string
  language: string
  description: string | null
  is_public: boolean
  created_at: string
  updated_at: string
}

export const LANGUAGES = [
  'javascript',
  'typescript',
  'python',
  'go',
  'rust',
  'java',
  'cpp',
  'php',
  'ruby',
  'sql',
  'bash',
  'yaml',
  'json',
] as const

export type Language = (typeof LANGUAGES)[number]
