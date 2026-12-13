// Small Markdown renderer for RCGA Assistant answers (chat page and floating widget).
// Output is HTML for setMessageHTML(), which sanitizes it with DOMPurify.
// Supports: # headings, --- rules, numbered and bulleted lists, **bold**, *italic*,
// and `code` spans (DOIs become links to the publications page).

function escapeHtml(str) {
  return (str || '').replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatInline(text) {
  // Code spans first, kept out of bold/italic parsing via placeholders.
  const spans = [];
  let html = text.replace(/`([^`]+)`/g, (match, code, offset, whole) => {
    let span;
    if (code.startsWith('10.') || code.includes('/rcga.')) {
      // The model often labels it itself ("DOI: `10...`", "**DOI:** `10...`", "**DOI**: `10...`");
      // do not print the label twice.
      const labelled = /doi:?$/i.test(whole.slice(Math.max(0, offset - 24), offset).replace(/[\s*_]/g, ''));
      span = `<a href="publications.html" class="doi-badge" title="Nashrni ko'rish">${labelled ? '' : 'DOI: '}${code} ↗</a>`;
    } else {
      span = `<code class="doi-badge">${code}</code>`;
    }
    spans.push(span);
    return `\u0000${spans.length - 1}\u0000`;
  });

  html = html.replace(/\*\*(?!\s)(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(?!\s)([^*]+?)(?<!\s)\*/g, '<em>$1</em>');
  return html.replace(/\u0000(\d+)\u0000/g, (match, i) => spans[Number(i)]);
}

export function formatMarkdown(text) {
  if (!text) return '';
  const out = [];
  let listType = null;
  const closeList = () => {
    if (listType) out.push(`</${listType}>`);
    listType = null;
  };

  for (const line of escapeHtml(text).split('\n')) {
    const trimmed = line.trim();
    const heading = trimmed.match(/^(#{1,6})\s+(.*?)\s*#*$/);
    const olMatch = trimmed.match(/^(\d+)[.)]\s+(.*)$/);
    const ulMatch = trimmed.match(/^[-•*+]\s+(.*)$/);

    if (/^([-*_])(\s*\1){2,}$/.test(trimmed)) {
      closeList();
      out.push('<hr>');
    } else if (heading) {
      closeList();
      const tag = heading[1].length <= 2 ? 'h3' : 'h4';
      out.push(`<${tag}>${formatInline(heading[2])}</${tag}>`);
    } else if (olMatch) {
      if (listType !== 'ol') {
        closeList();
        // Keep the model's numbering when a bullet list interrupts a numbered one.
        const start = Number(olMatch[1]);
        out.push(start > 1 ? `<ol start="${start}">` : '<ol>');
        listType = 'ol';
      }
      out.push(`<li>${formatInline(olMatch[2])}</li>`);
    } else if (ulMatch) {
      if (listType !== 'ul') {
        closeList();
        out.push('<ul>');
        listType = 'ul';
      }
      out.push(`<li>${formatInline(ulMatch[1])}</li>`);
    } else {
      closeList();
      if (trimmed) out.push(`<p>${formatInline(trimmed)}</p>`);
    }
  }
  closeList();
  return out.join('');
}
