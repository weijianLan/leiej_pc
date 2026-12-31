const MAX_SITE_NOTICES = 3

function noticeText(item, language, fallback) {
  if (typeof item === 'string') return item.trim()
  if (!item || typeof item !== 'object') return ''

  const localized = item[`text_${language}`] || item[`message_${language}`]
  if (typeof localized === 'string' && localized.trim()) return localized.trim()
  if (typeof fallback === 'string' && fallback.trim()) return fallback.trim()

  const generic = item.text || item.content || item.message
  return typeof generic === 'string' ? generic.trim() : ''
}

export function normalizeSiteNotices(items, locale, fallback = []) {
  const language = String(locale || '').toLowerCase().startsWith('zh')
    ? 'zh'
    : String(locale || '').toLowerCase().startsWith('es')
      ? 'es'
      : 'en'
  const rows = Array.isArray(items) ? items : []
  const messages = rows.slice(0, MAX_SITE_NOTICES)
    .map((item, index) => noticeText(item, language, fallback[index]))
    .filter(Boolean)

  return messages.length ? messages : fallback.slice(0, MAX_SITE_NOTICES)
}
