/**
 * 墨西哥地址数据服务
 * 直接使用 eb_mexico_area.json 数据
 * 提供州/城市选择和邮编自动填充功能
 */

let cachedData = null
let statesCache = null
let postCodeIndex = null

/**
 * 加载地址数据
 */
async function loadData() {
  if (cachedData) return cachedData

  try {
    // 尝试多个路径，兼容开发和生产环境
    const paths = [
      '/pc/data/eb_mexico_area.json',  // 生产环境
      '/data/eb_mexico_area.json'       // 开发环境
    ]

    let response = null
    for (const path of paths) {
      try {
        response = await fetch(path)
        if (response.ok) break
      } catch (e) {
        continue
      }
    }

    if (!response || !response.ok) {
      throw new Error('无法加载地址数据文件')
    }

    const json = await response.json()
    cachedData = json.RECORDS || []
    return cachedData
  } catch (error) {
    console.error('加载地址数据失败:', error)
    return []
  }
}

/**
 * 获取所有州列表
 * @returns {Promise<Array>} 州列表 [{id, name, code}]
 */
async function getStates() {
  if (statesCache) return statesCache

  const data = await loadData()
  statesCache = data
    .filter(r => r.level === '2' && r.type === 'city')
    .map(r => ({
      id: r.id,
      name: r.name,
      code: r.code || ''
    }))
  return statesCache
}

/**
 * 根据州ID获取城市列表
 * @param {string} stateId 州ID
 * @returns {Promise<Array>} 城市列表 [{id, name, post_code}]
 */
async function getCitiesByState(stateId) {
  const data = await loadData()
  return data
    .filter(r => r.level === '3' && r.type === 'area' && r.parent_id === stateId)
    .map(r => ({
      id: r.id,
      name: r.name,
      post_code: r.post_code || ''
    }))
}

/**
 * 构建邮编索引
 * 数据结构: level=2(州) -> level=3(城市) -> level=4(街道,有邮编)
 */
async function buildPostCodeIndex() {
  if (postCodeIndex) return postCodeIndex

  const data = await loadData()
  postCodeIndex = {}

  // 构建 id -> record 的映射，用于快速查找父级
  const idMap = {}
  data.forEach(r => {
    idMap[r.id] = r
  })

  // 索引 level=4 的街道（邮编在这里）
  data.filter(r => r.level === '4' && r.type === 'street' && r.post_code).forEach(street => {
    const postCode = street.post_code
    if (!postCode) return

    // 向上追溯：街道 -> 城市(level=3) -> 州(level=2)
    const city = idMap[street.parent_id]
    if (!city || city.level !== '3') return

    const state = idMap[city.parent_id]
    if (!state || state.level !== '2') return

    if (!postCodeIndex[postCode]) {
      postCodeIndex[postCode] = []
    }

    // 保存所有街道信息（不去重）
    postCodeIndex[postCode].push({
      streetId: street.id,
      streetName: street.name,
      cityId: city.id,
      cityName: city.name,
      stateId: state.id,
      stateName: state.name
    })
  })

  return postCodeIndex
}

/**
 * 根据邮编查找地址信息
 * @param {string} postCode 邮政编码
 * @returns {Promise<Object|null>} 地址信息或null
 * 返回格式: {
 *   found: boolean,
 *   exact: boolean, // 是否精确匹配（只有一个城市一个街道）
 *   state: {id, name, code} | null,
 *   city: {id, name, post_code} | null,
 *   cities: Array, // 当有多个城市时返回城市列表
 *   streets: Array // 所有匹配的街道列表
 * }
 */
async function findByPostCode(postCode) {
  if (!postCode || postCode.length !== 5) {
    return { found: false, exact: false, state: null, city: null, cities: [], streets: [] }
  }

  const index = await buildPostCodeIndex()
  const matches = index[postCode]

  if (!matches || matches.length === 0) {
    return { found: false, exact: false, state: null, city: null, cities: [], streets: [] }
  }

  // 获取所有街道信息
  const streets = matches.map(match => ({
    id: match.streetId,
    name: match.streetName,
    cityId: match.cityId,
    cityName: match.cityName,
    stateId: match.stateId,
    stateName: match.stateName
  }))

  // 按城市分组
  const cityMap = {}
  matches.forEach(match => {
    if (!cityMap[match.cityId]) {
      cityMap[match.cityId] = {
        id: match.cityId,
        name: match.cityName,
        stateId: match.stateId,
        stateName: match.stateName,
        post_code: postCode
      }
    }
  })

  const cities = Object.values(cityMap)

  // 获取所有涉及的州
  const stateMap = {}
  matches.forEach(match => {
    if (!stateMap[match.stateId]) {
      stateMap[match.stateId] = {
        id: match.stateId,
        name: match.stateName,
        code: ''
      }
    }
  })

  const states = Object.values(stateMap)

  if (states.length === 1 && cities.length === 1) {
    // 只有一个州和一个城市
    return {
      found: true,
      exact: streets.length === 1, // 只有一个街道才是精确匹配
      state: states[0],
      city: cities[0],
      cities: cities,
      streets: streets
    }
  } else if (states.length === 1) {
    // 同一个州，多个城市
    return {
      found: true,
      exact: false,
      state: states[0],
      city: null,
      cities: cities,
      streets: streets
    }
  } else {
    // 多个州 - 返回第一个州的数据
    const firstState = states[0]
    const firstStateCities = cities.filter(c => c.stateId === firstState.id)
    const firstStateStreets = streets.filter(s => s.stateId === firstState.id)

    return {
      found: true,
      exact: false,
      state: firstState,
      city: null,
      cities: firstStateCities,
      streets: firstStateStreets
    }
  }
}

/**
 * 根据州名称查找州信息
 * @param {string} stateName 州名称
 * @returns {Promise<Object|null>} 州信息
 */
async function findStateByName(stateName) {
  const states = await getStates()
  return states.find(s => s.name === stateName) || null
}

/**
 * 根据城市名称和州ID查找城市信息
 * @param {string} cityName 城市名称
 * @param {string} stateId 州ID
 * @returns {Promise<Object|null>} 城市信息
 */
async function findCityByName(cityName, stateId) {
  const cities = await getCitiesByState(stateId)
  return cities.find(c => c.name === cityName) || null
}

/**
 * 根据城市ID获取街道列表
 * @param {string} cityId 城市ID
 * @returns {Promise<Array>} 街道列表 [{id, name, post_code}]
 */
async function getStreetsByCity(cityId) {
  const data = await loadData()
  return data
    .filter(r => r.level === '4' && r.type === 'street' && r.parent_id === cityId)
    .map(r => ({
      id: r.id,
      name: r.name,
      post_code: r.post_code || ''
    }))
}

export default {
  loadData,
  getStates,
  getCitiesByState,
  getStreetsByCity,
  findByPostCode,
  findStateByName,
  findCityByName
}
