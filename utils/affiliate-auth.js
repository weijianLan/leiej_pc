export const AFFILIATE_TOKEN_COOKIE = 'affiliate_token'
export const AFFILIATE_OWNER_COOKIE = 'affiliate_owner'

const COOKIE_OPTIONS = {
  maxAge: 60 * 60 * 24 * 15,
  path: '/',
  sameSite: 'lax'
}

const normalizeId = (value) => {
  if (value === undefined || value === null || value === '') return ''
  return String(value)
}

export const resolveMallUserId = (user) => {
  const sources = [user, user && user.data, user && user.user]

  for (const source of sources) {
    if (!source || typeof source !== 'object') continue
    const id = source.uid || source.user_id || source.id
    if (id !== undefined && id !== null && id !== '') return id
  }

  return ''
}

export const clearAffiliateSession = ($cookies) => {
  if (!$cookies) return
  $cookies.remove(AFFILIATE_TOKEN_COOKIE, { path: '/' })
  $cookies.remove(AFFILIATE_OWNER_COOKIE, { path: '/' })
}

export const getAffiliateSession = ($cookies, mallUserId) => {
  if (!$cookies) return null

  const token = $cookies.get(AFFILIATE_TOKEN_COOKIE)
  const ownerId = normalizeId($cookies.get(AFFILIATE_OWNER_COOKIE))
  const currentUserId = normalizeId(mallUserId)

  if (!token || !ownerId || !currentUserId || ownerId !== currentUserId) {
    if (token || ownerId) clearAffiliateSession($cookies)
    return null
  }

  return { token: String(token), ownerId }
}

export const getAffiliateToken = ($cookies, mallUserId) => {
  const session = getAffiliateSession($cookies, mallUserId)
  return session ? session.token : ''
}

export const setAffiliateSession = ($cookies, token, mallUserId) => {
  const ownerId = normalizeId(mallUserId)
  if (!$cookies || !token || !ownerId) {
    throw new Error('Unable to save affiliate session')
  }

  clearAffiliateSession($cookies)
  $cookies.set(AFFILIATE_TOKEN_COOKIE, String(token), COOKIE_OPTIONS)
  $cookies.set(AFFILIATE_OWNER_COOKIE, ownerId, COOKIE_OPTIONS)
}
