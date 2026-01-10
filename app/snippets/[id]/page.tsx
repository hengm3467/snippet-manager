'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { supabase } from '@/lib/supabase'
import { Snippet } from '@/lib/types'
import Link from 'next/link'

export default function SnippetPage() {
  const { user } = useAuth()
  const router = useRouter()
  const params = useParams()
  const snippetId = params.id as string

  const [snippet, setSnippet] = useState<Snippet | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [highlightedCode, setHighlightedCode] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (snippetId) {
      fetchSnippet()
    }
  }, [snippetId])

  useEffect(() => {
    if (snippet) {
      highlightCode()
    }
  }, [snippet])

  const fetchSnippet = async () => {
    const { data, error } = await supabase
      .from('snippets')
      .select('*')
      .eq('id', snippetId)
      .single()

    if (error) {
      setError('Snippet not found')
      setLoading(false)
      return
    }

    // Check if user has access
    if (!data.is_public && data.user_id !== user?.id) {
      setError('You do not have permission to view this snippet')
      setLoading(false)
      return
    }

    setSnippet(data)
    setLoading(false)
  }

  const highlightCode = async () => {
    if (!snippet) return
    // Simple HTML escape for display
    setHighlightedCode(`<pre class="bg-slate-800 p-4 rounded-lg overflow-x-auto text-sm"><code class="text-green-400 whitespace-pre-wrap">${escapeHtml(snippet.code)}</code></pre>`)
  }

  const escapeHtml = (text: string) => {
    const div = document.createElement('div')
    div.textContent = text
    return div.innerHTML
  }

  const handleCopy = async () => {
    if (!snippet) return
    await navigator.clipboard.writeText(snippet.code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleCopyEmbed = () => {
    const embedCode = `<div id="snippet-${snippetId}"></div>
<script src="http://localhost:3000/embed/${snippetId}" async></script>`

    navigator.clipboard.writeText(embedCode)
    alert('Embed code copied!')
  }

  const isOwner = user?.id === snippet?.user_id

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    )
  }

  if (error || !snippet) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-400 text-xl mb-4">{error || 'Snippet not found'}</div>
          <Link
            href="/dashboard"
            className="text-blue-400 hover:text-blue-300"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="border-b border-slate-700">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link
                href="/dashboard"
                className="text-slate-400 hover:text-white transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </Link>
              <h1 className="text-xl font-semibold text-white truncate">
                {snippet.title}
              </h1>
            </div>
            {isOwner && (
              <div className="flex items-center gap-2">
                <Link
                  href={`/snippets/${snippet.id}/edit`}
                  className="px-3 py-1 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded transition-colors"
                >
                  Edit
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-8">
        {/* Meta */}
        <div className="flex items-center gap-3 mb-6">
          <span className="px-3 py-1 bg-blue-500/20 text-blue-400 text-sm rounded">
            {snippet.language}
          </span>
          {snippet.is_public && (
            <span className="px-3 py-1 bg-green-500/20 text-green-400 text-sm rounded">
              Public
            </span>
          )}
          <span className="text-slate-500 text-sm">
            Created {new Date(snippet.created_at).toLocaleDateString()}
          </span>
        </div>

        {/* Description */}
        {snippet.description && (
          <p className="text-slate-300 mb-6">{snippet.description}</p>
        )}

        {/* Code Block */}
        <div className="relative mb-6">
          <button
            onClick={handleCopy}
            className="absolute top-4 right-4 px-3 py-1 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded transition-colors flex items-center gap-2"
          >
            {copied ? (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Copied!
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Copy
              </>
            )}
          </button>
          <div
            dangerouslySetInnerHTML={{ __html: highlightedCode }}
            className="rounded-lg overflow-hidden"
          />
        </div>

        {/* Embed Section (only for owner) */}
        {isOwner && (
          <div className="bg-slate-800 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Embed this Snippet</h3>
            <p className="text-slate-400 text-sm mb-4">
              Copy this code and paste it into your website to embed this snippet.
            </p>
            <div className="bg-slate-900 rounded p-4 mb-4">
              <code className="text-sm text-green-400">
                {`<div id="snippet-${snippetId}"></div>
<script src="${window.location.origin}/embed/${snippetId}" async></script>`}
              </code>
            </div>
            <button
              onClick={handleCopyEmbed}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded transition-colors"
            >
              Copy Embed Code
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
