import DOMPurify from 'dompurify';

// Only legacy rich text uses HTML; React renders page markup and user labels.
export function setHTML(element: Element, markup: string, extraAttributes: string[] = []) {
  element.innerHTML = DOMPurify.sanitize(markup, {
    ADD_ATTR: extraAttributes,
    USE_PROFILES: { html: true, svg: true },
    FORBID_TAGS: ['style', 'iframe', 'form'],
    FORBID_ATTR: ['srcdoc'],
  });
}

export function setMessageHTML(element: Element, markup: string) {
  element.innerHTML = DOMPurify.sanitize(markup, {
    ALLOWED_TAGS: ['a', 'br', 'code', 'div', 'em', 'h3', 'h4', 'hr', 'li', 'ol', 'p', 'span', 'strong', 'ul'],
    ALLOWED_ATTR: ['class', 'href', 'start', 'title'],
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false,
  });
}

const SOURCE_PAGES = ['/publications.html', '/library.html', '/news.html', '/events.html', '/institutions.html'];

// Pages an assistant answer may link to as its source; anything else is shown as plain text.
export function sourceURL(value: unknown) {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value, window.location.origin);
    if (url.origin !== window.location.origin) return null;
    if (SOURCE_PAGES.includes(url.pathname)) return url.pathname;
    const id = url.searchParams.get('id');
    if (url.pathname === '/publication-detail.html' && id && /^[1-9][0-9]*$/.test(id)) {
      return `${url.pathname}?id=${id}`;
    }
    const theme = url.searchParams.get('t');
    if (url.pathname === '/theme.html' && theme && /^[a-z-]{1,40}$/.test(theme)) {
      return `${url.pathname}?t=${theme}`;
    }
  } catch { /* Invalid URLs have no clickable target. */ }
  return null;
}

export function escapeHTML(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]!);
}
