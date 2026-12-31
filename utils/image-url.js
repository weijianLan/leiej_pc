const TRANSFORM_HOSTS = new Set(['r2.leiej.com'])

function positiveDimension(value) {
  const number = Number(value)
  return Number.isInteger(number) && number > 0 ? number : 0
}

/**
 * Build a Cloudflare Image Transform URL for R2 images.
 * Other hosts and already transformed URLs are returned unchanged so legacy
 * assets and local development images keep working.
 */
export function imageUrl(src, width, height) {
  if (typeof src !== 'string' || !src.trim()) return ''

  const original = src.trim()
  const targetWidth = positiveDimension(width)
  const targetHeight = positiveDimension(height == null ? width : height)
  if (!targetWidth || !targetHeight) return original

  let parsed
  try {
    parsed = new URL(original)
  } catch (error) {
    return original
  }

  if (!TRANSFORM_HOSTS.has(parsed.hostname) || /\/cdn-cgi\/image\//i.test(parsed.pathname)) {
    return original
  }

  return `${parsed.origin}/cdn-cgi/image/width=${targetWidth},height=${targetHeight}/${original}`
}
