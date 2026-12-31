const objectValue = (value) => {
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value)
      return parsed && typeof parsed === 'object' ? parsed : {}
    } catch (error) { return {} }
  }
  return value && typeof value === 'object' ? value : {}
}
const textValue = (value) => typeof value === 'string' || typeof value === 'number' ? String(value).trim() : ''

export const normalizeSample = (item = {}) => ({
  ...item,
  id: Number(item.application_id),
  product_id: Number(item.product_id),
  status: item.status === null || item.status === undefined || item.status === '' ? -1 : Number(item.status),
  quantity: Number(item.quantity) || 0,
  address_snapshot: objectValue(item.address_snapshot),
  sku_snapshot: objectValue(item.sku_snapshot),
  tracking_number: textValue(item.tracking_number)
})

export const sampleSkuLabel = (snapshot) => {
  const sku = objectValue(snapshot)
  const detail = objectValue(sku.detail)
  const values = Object.values(detail).map(textValue).filter(Boolean)
  return values.join(' / ') || textValue(sku.sku)
}

// iMile returns the same locus structure used on the mall order detail page.
export const normalizeSampleTracking = (value) => {
  const data = objectValue(value)
  const locus = objectValue(data.locus)
  const nodes = (Array.isArray(locus) ? locus : []).map(objectValue).map((node) => ({
    time: textValue(node.time || node.latestStatusTime || node.statusTime || node.scanTime),
    status: textValue(node.status || node.latestStatus || node.latestLocus || node.locus || node.description),
    site: textValue(node.site || node.latestSite),
    detail: textValue(node.detail || node.locusDetailed || node.locus_detailed)
  })).filter((node) => node.time || node.status || node.site || node.detail)
  return {
    number: textValue(data.billNo),
    status: textValue(data.latestLocus || data.latestStatus),
    time: textValue(data.latestStatusTime),
    site: textValue(data.latestSite),
    nodes
  }
}
