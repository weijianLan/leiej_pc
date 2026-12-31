export function createStoreSlug(name) {
  const slug = String(name || '')
    .trim()
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/[\\/#?%]+/g, ' ')
    .replace(/\s+/g, '-')
    .replace(/^-+|-+$/g, '');

  return slug || 'store';
}

export function getStoreRouteId(route) {
  return (route.params && route.params.id) || (route.query && route.query.id) || '';
}

export function buildStorePath(storeName, storeId, childPath = '') {
  const id = String(storeId || '').trim();
  const child = childPath ? `/${String(childPath).replace(/^\/+/, '')}` : '';

  if (!id) {
    return `/store${child}`;
  }

  return `/store/${encodeURIComponent(createStoreSlug(storeName))}/${encodeURIComponent(id)}${child}`;
}

export function getStoreNameByLocale(store, locale) {
  if (!store) {
    return '';
  }

  if (locale === 'en-US') {
    return store.mer_name_english || store.mer_name || store.mer_name_spanish || '';
  }

  if (locale === 'zh-CN') {
    return store.mer_name || store.mer_name_english || store.mer_name_spanish || '';
  }

  return store.mer_name_spanish || store.mer_name || store.mer_name_english || '';
}
