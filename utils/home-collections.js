export function topHomeCategories(items) {
  return Array.isArray(items) ? items.slice(0, 8) : []
}

export function featuredHomeSections(items) {
  return Array.isArray(items)
    ? items.filter(item => item && Array.isArray(item.list) && item.list.length > 0).slice(0, 3)
    : []
}
