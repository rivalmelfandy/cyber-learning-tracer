/**
 * Parser Markdown ringan dengan sanitasi HTML anti-XSS.
 *
 * Cara kerja sanitasi:
 * 1. Seluruh input mentah di-escape terlebih dahulu (escapeHTML) sehingga tag HTML
 *    seperti <script>, <img onerror=...>, atau <iframe> berubah menjadi teks biasa.
 * 2. Hanya sintaks Markdown aman yang dikonversi menjadi tag HTML terstruktur.
 * 3. Tautan [label](url) divalidasi dengan safeURL() agar hanya mengizinkan http:// atau https://
 *    (memblokir skema berbahaya seperti javascript: atau data:).
 */

import { escapeHTML, safeURL } from './dom.js';

function formatInlineMarkdown(escapedLine) {
  let out = escapedLine;

  // Inline code: `code`
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');

  // Bold: **text**
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

  // Italic: *text*
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');

  // Links: [label](url) — validasi protokol agar bebas javascript: XSS
  out = out.replace(/\[([^\]]+)\]\(([^()\s]*(?:\([^()]*\)[^()\s]*)*)\)/g, (_m, label, rawUrl) => {
    const cleanUrl = safeURL(rawUrl.replace(/&amp;/g, '&'));
    if (!cleanUrl) return label;
    return `<a href="${escapeHTML(cleanUrl)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  });

  return out;
}

export function renderSafeMarkdown(rawMarkdown) {
  if (!rawMarkdown) return '';

  // Langkah 1: Escape seluruh HTML mentah sebelum parsing
  const escaped = escapeHTML(rawMarkdown);
  const lines = escaped.split(/\r?\n/);

  const html = [];
  let inCodeBlock = false;
  let inList = false;

  const closeList = () => {
    if (inList) {
      html.push('</ul>');
      inList = false;
    }
  };

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      closeList();
      if (!inCodeBlock) {
        inCodeBlock = true;
        html.push('<pre class="md-pre"><code>');
      } else {
        inCodeBlock = false;
        html.push('</code></pre>');
      }
      continue;
    }

    if (inCodeBlock) {
      html.push(`${line}\n`);
      continue;
    }

    const trimmed = line.trim();

    if (!trimmed) {
      closeList();
      continue;
    }

    if (trimmed.startsWith('### ')) {
      closeList();
      html.push(`<h4>${formatInlineMarkdown(trimmed.slice(4))}</h4>`);
    } else if (trimmed.startsWith('## ')) {
      closeList();
      html.push(`<h3>${formatInlineMarkdown(trimmed.slice(3))}</h3>`);
    } else if (trimmed.startsWith('# ')) {
      closeList();
      html.push(`<h2>${formatInlineMarkdown(trimmed.slice(2))}</h2>`);
    } else if (trimmed.startsWith('&gt; ')) {
      closeList();
      html.push(`<blockquote>${formatInlineMarkdown(trimmed.slice(5))}</blockquote>`);
    } else if (/^[-*]\s+/.test(trimmed)) {
      if (!inList) {
        inList = true;
        html.push('<ul>');
      }
      html.push(`<li>${formatInlineMarkdown(trimmed.replace(/^[-*]\s+/, ''))}</li>`);
    } else {
      closeList();
      html.push(`<p>${formatInlineMarkdown(trimmed)}</p>`);
    }
  }

  closeList();
  if (inCodeBlock) {
    html.push('</code></pre>');
  }

  return `<div class="md-preview">${html.join('')}</div>`;
}
