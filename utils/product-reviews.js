export function maskReviewNickname(value) {
  const name = typeof value === 'string' ? value.trim() : ''
  if (!name) return ''
  if (name.includes('*')) return name
  if (name.includes('@')) return `${Array.from(name)[0]}***`

  const parts = name.split(/\s+/)
  if (parts.length > 1) {
    return `${Array.from(parts[0])[0]}*** ${Array.from(parts[1])[0]}***`
  }

  const characters = Array.from(name)
  return `${characters[0]}**`
}

export function prioritizePhotoReviews(reviews) {
  if (!Array.isArray(reviews)) return []

  return reviews
    .map((review, index) => ({ review, index }))
    .sort((left, right) => {
      const leftHasPhoto = Array.isArray(left.review && left.review.pics) && left.review.pics.length > 0
      const rightHasPhoto = Array.isArray(right.review && right.review.pics) && right.review.pics.length > 0
      return Number(rightHasPhoto) - Number(leftHasPhoto) || left.index - right.index
    })
    .map(entry => entry.review)
}
