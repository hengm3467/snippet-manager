import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: snippetId } = await params
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  const supabase = createClient(supabaseUrl, supabaseKey)

  const { data: snippet, error } = await supabase
    .from('snippets')
    .select('*')
    .eq('id', snippetId)
    .single()

  if (error || !snippet) {
    return new NextResponse('console.error("Snippet not found");', {
      status: 404,
      headers: {
        'Content-Type': 'application/javascript',
        'Access-Control-Allow-Origin': '*',
      },
    })
  }

  if (!snippet.is_public) {
    return new NextResponse('console.error("This snippet is private");', {
      status: 403,
      headers: {
        'Content-Type': 'application/javascript',
        'Access-Control-Allow-Origin': '*',
      },
    })
  }

  const script = `
(function() {
  const containerId = 'snippet-${snippetId}';
  const container = document.getElementById(containerId);

  if (!container) {
    console.error('Container not found: ' + containerId);
    return;
  }

  const snippetData = ${JSON.stringify(snippet)};

  container.innerHTML = \`
    <style>
      .snippet-embed-${snippetId} {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
        background: #0d1117;
        border-radius: 8px;
        overflow: hidden;
        margin: 16px 0;
      }
      .snippet-embed-${snippetId} .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 16px;
        background: #161b22;
        border-bottom: 1px solid #30363d;
      }
      .snippet-embed-${snippetId} .title {
        color: #c9d1d9;
        font-size: 14px;
        font-weight: 600;
      }
      .snippet-embed-${snippetId} .language {
        color: #8b949e;
        font-size: 12px;
      }
      .snippet-embed-${snippetId} .code {
        padding: 16px;
        overflow-x: auto;
        color: #c9d1d9;
        font-size: 14px;
        line-height: 1.5;
      }
      .snippet-embed-${snippetId} .copy-btn {
        background: #238636;
        color: white;
        border: none;
        padding: 6px 12px;
        border-radius: 6px;
        font-size: 12px;
        cursor: pointer;
        transition: background 0.2s;
      }
      .snippet-embed-${snippetId} .copy-btn:hover {
        background: #2ea043;
      }
    </style>
    <div class="snippet-embed-${snippetId}">
      <div class="header">
        <div>
          <div class="title">\${snippetData.title}</div>
          <div class="language">\${snippetData.language}</div>
        </div>
        <button class="copy-btn" onclick="copyCode()">Copy</button>
      </div>
      <pre class="code"><code>\${escapeHtml(snippetData.code)}</code></pre>
    </div>
  \`;

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function copyCode() {
    navigator.clipboard.writeText(\`${snippet.code.replace(/`/g, '\\`').replace(/\\/g, '\\\\')}\`);
    const btn = document.querySelector('.snippet-embed-${snippetId} .copy-btn');
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = 'Copy'; }, 2000);
  }
})();
  `.trim()

  return new NextResponse(script, {
    headers: {
      'Content-Type': 'application/javascript',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=3600',
    },
  })
}
