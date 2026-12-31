const ENDPOINT = '/api/common/recordVisit'
const BATCH_SIZE = 10
const MAX_QUEUE_SIZE = BATCH_SIZE * 5
const MAX_TEXT_LENGTH = 80
const STORAGE_KEY = 'leiej_record_visit_pending_logs'

function pad(value) {
  return String(value).padStart(2, '0')
}

function formatDate(date = new Date()) {
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate())
  ].join('-') + ' ' + [
    pad(date.getHours()),
    pad(date.getMinutes()),
    pad(date.getSeconds())
  ].join(':')
}

function toPlainObject(value) {
  if (!value || typeof value !== 'object') return {}
  return JSON.parse(JSON.stringify(value))
}

function stringifyParams(params) {
  if (typeof params === 'string') return params || '{}'
  if (!params || typeof params !== 'object') return '{}'
  try {
    return JSON.stringify(params)
  } catch (error) {
    return '{}'
  }
}

function normalizeText(text) {
  return String(text || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_TEXT_LENGTH)
}

function getRouteTypeId(route = {}) {
  const params = route.params || {}
  const query = route.query || {}
  const candidates = [
    params.id,
    params.product_id,
    params.store_id,
    params.mer_id,
    query.id,
    query.product_id,
    query.store_id,
    query.mer_id
  ]
  const value = candidates.find(item => item !== undefined && item !== null && item !== '')
  if (value !== undefined) return value
  const path = route.path || route.fullPath || ''
  const match = path.match(/^\/goods(?:_seckill)?_detail\/(\d+)/)
  return match ? match[1] : ''
}

function getRouteEventName(route = {}) {
  const path = route.path || ''
  if (/^\/goods_detail\//.test(path)) return '商品详情'
  if (/^\/goods_seckill_detail\//.test(path)) return '秒杀商品详情'
  if (/^\/shopping_cart/.test(path)) return '购物车列表'
  if (/^\/order_confirm/.test(path)) return '结账页'
  if (/^\/pay/.test(path)) return '支付页'
  if (/^\/store(?:\/|$)/.test(path)) return '店铺页'
  if (/^\/category/.test(path)) return '商品分类'
  if (/^\/goods_list/.test(path)) return '商品列表'
  if (/^\/user/.test(path)) return '个人中心'
  if (/^\/login/.test(path)) return '登录页'
  if (path === '/' || path === '') return '首页'
  return '页面浏览'
}

function getRequestParamsFromRoute(route = {}) {
  return stringifyParams({
    params: toPlainObject(route.params),
    query: toPlainObject(route.query)
  })
}

function isTrackableClickTarget(target) {
  if (!target || typeof target.closest !== 'function') return null
  return target.closest('button, a, [role="button"], input[type="button"], input[type="submit"], .el-button')
}

function getTargetName(target) {
  if (!target) return ''
  const datasetName = target.getAttribute && (
    target.getAttribute('data-track-name') ||
    target.getAttribute('aria-label') ||
    target.getAttribute('title') ||
    target.getAttribute('placeholder') ||
    target.getAttribute('value')
  )
  return normalizeText(datasetName || target.innerText || target.textContent || '')
}

export default function ({ app, route, $axios }, inject) {
  if (process.server) return

  const queue = []
  let isFlushing = false
  let isKeepAliveFlushing = false
  let isPageClosing = false
  let activePage = null

  function getUserId() {
    const user = (app.$auth && app.$auth.user) || {}
    return user.uid || user.user_id || user.id || 0
  }

  function getLanguageParam() {
    const locale = app.i18n && app.i18n.locale
    if (locale === 'en-US') return 'english'
    if (locale === 'zh-CN') return 'chinese'
    return 'spanish'
  }

  function getEndpointUrl() {
    const baseURL = ($axios && $axios.defaults && $axios.defaults.baseURL) || window.location.origin
    const url = new URL(ENDPOINT, baseURL)
    url.searchParams.set('lang', getLanguageParam())
    return url.toString()
  }

  function normalizeLog(log = {}) {
    const currentRoute = app.router && app.router.currentRoute ? app.router.currentRoute : route
    return {
      uid: log.uid !== undefined ? log.uid : getUserId(),
      type: log.type || 'click',
      type_id: log.type_id !== undefined ? log.type_id : getRouteTypeId(currentRoute),
      create_time: log.create_time || formatDate(),
      event_name: log.event_name || '点击',
      page_url: log.page_url || (currentRoute && currentRoute.fullPath) || window.location.pathname,
      stay_duration: Number(log.stay_duration || 0),
      target_name: log.target_name || '',
      request_method: log.request_method || '',
      request_params: stringifyParams(log.request_params)
    }
  }

  function trimQueue() {
    if (queue.length > MAX_QUEUE_SIZE) {
      queue.splice(0, queue.length - MAX_QUEUE_SIZE)
    }
  }

  function persistQueue() {
    try {
      if (!window.localStorage) return
      if (!queue.length) {
        window.localStorage.removeItem(STORAGE_KEY)
        return
      }
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(queue))
    } catch (error) {
      // ignore storage failures
    }
  }

  function restoreQueue() {
    try {
      if (!window.localStorage) return
      const rawLogs = window.localStorage.getItem(STORAGE_KEY)
      if (!rawLogs) return
      const logs = JSON.parse(rawLogs)
      if (!Array.isArray(logs)) return
      queue.push(...logs.slice(-MAX_QUEUE_SIZE).map(log => normalizeLog(log)))
      trimQueue()
      persistQueue()
    } catch (error) {
      try {
        window.localStorage.removeItem(STORAGE_KEY)
      } catch (storageError) {
        // ignore storage cleanup failures
      }
    }
  }

  function removeQueuedLogs(logs) {
    logs.forEach(log => {
      const index = queue.indexOf(log)
      if (index !== -1) queue.splice(index, 1)
    })
    persistQueue()
  }

  function getFormBody(logs) {
    const body = new URLSearchParams()
    logs.forEach((log, index) => {
      Object.keys(log).forEach(key => {
        const value = log[key]
        body.append(`logs[${index}][${key}]`, value === undefined || value === null ? '' : String(value))
      })
    })
    return body
  }

  function sendByBeacon(logs) {
    if (!navigator.sendBeacon) return false
    try {
      return navigator.sendBeacon(getEndpointUrl(), getFormBody(logs))
    } catch (error) {
      return false
    }
  }

  function flushWithKeepAlive(logs) {
    if (!logs.length) return
    if (sendByBeacon(logs)) {
      removeQueuedLogs(logs)
      return
    }

    if (window.fetch) {
      try {
        window.fetch(getEndpointUrl(), {
          method: 'POST',
          body: getFormBody(logs),
          keepalive: true,
          credentials: 'include'
        }).then(response => {
          if (response.ok) removeQueuedLogs(logs)
        }).catch(() => {})
      } catch (error) {
        // Keep the persisted queue for the next page load.
      }
    }
  }

  async function flush(options = {}) {
    if (!queue.length) return

    if (options.keepAlive) {
      const logs = queue.slice()
      persistQueue()
      flushWithKeepAlive(logs)
      return
    }

    if (isFlushing) return
    const logs = queue.slice()
    persistQueue()
    isFlushing = true
    try {
      await $axios.post(ENDPOINT, { logs })
      removeQueuedLogs(logs)
    } catch (error) {
      persistQueue()
    } finally {
      isFlushing = false
      if (queue.length >= BATCH_SIZE) {
        window.setTimeout(() => flush(), 0)
      }
    }
  }

  function track(log = {}) {
    const entry = normalizeLog(log)
    queue.push(entry)
    trimQueue()
    persistQueue()
    if (!isKeepAliveFlushing && queue.length >= BATCH_SIZE) {
      refreshActivePageDuration()
      flush()
    }
    return entry
  }

  function trackAction(log = {}, event) {
    if (event) event.__recordVisitHandled = true
    track({
      type: 'click',
      stay_duration: 0,
      ...log,
      request_params: log.request_params || {}
    })
  }

  function startPage(currentRoute) {
    if (!currentRoute) return
    const pageRoute = {
      fullPath: currentRoute.fullPath,
      path: currentRoute.path,
      params: toPlainObject(currentRoute.params),
      query: toPlainObject(currentRoute.query)
    }
    const routeKey = pageRoute.fullPath || pageRoute.path || window.location.pathname
    if (activePage && activePage.routeKey === routeKey) return
    const createTime = formatDate()
    activePage = {
      route: pageRoute,
      routeKey,
      startAt: Date.now(),
      pageLog: null
    }
    activePage.pageLog = track({
      type: 'page_view',
      type_id: getRouteTypeId(pageRoute),
      create_time: createTime,
      event_name: getRouteEventName(pageRoute),
      page_url: pageRoute.fullPath || pageRoute.path || window.location.pathname,
      stay_duration: 0,
      target_name: '',
      request_method: 'GET',
      request_params: getRequestParamsFromRoute(pageRoute)
    })
  }

  function getCurrentRoute() {
    const routerRoute = app.router && app.router.currentRoute
    if (routerRoute && (routerRoute.fullPath || routerRoute.path)) return routerRoute

    const locationPath = window.location && window.location.pathname
    const locationSearch = window.location && window.location.search
    if (locationPath && locationPath !== '/' && (!route || route.path === '/')) {
      return {
        path: locationPath,
        fullPath: locationPath + (locationSearch || ''),
        params: {},
        query: {}
      }
    }
    return route
  }

  function refreshActivePageDuration(pageState = activePage) {
    if (!pageState || !pageState.pageLog) return
    pageState.pageLog.stay_duration = Math.max(Math.round((Date.now() - pageState.startAt) / 1000), 0)
  }

  function finishPage() {
    if (!activePage) return
    refreshActivePageDuration(activePage)
    activePage = null
  }

  function handleClick(event) {
    if (event.__recordVisitHandled) return
    const target = isTrackableClickTarget(event.target)
    if (!target) return
    const targetName = getTargetName(target)
    if (!targetName) return
    track({
      type: 'click',
      event_name: targetName,
      target_name: targetName,
      request_params: {}
    })
  }

  function handleSubmit(event) {
    const targetName = getTargetName(event.target) || '表单提交'
    track({
      type: 'submit',
      event_name: targetName,
      target_name: targetName,
      request_method: 'POST',
      request_params: {}
    })
  }

  function handleError(event) {
    const message = event && (event.message || (event.reason && event.reason.message))
    track({
      type: 'error',
      event_name: '前端异常',
      target_name: normalizeText(message),
      request_params: {}
    })
  }

  function closeAndFlush() {
    if (isPageClosing) return
    isPageClosing = true
    isKeepAliveFlushing = true
    finishPage()
    flush({ keepAlive: true })
    isKeepAliveFlushing = false
  }

  function handlePageShow(event) {
    if (activePage) return
    isPageClosing = false
    startPage(getCurrentRoute())
  }

  document.addEventListener('click', handleClick)
  document.addEventListener('submit', handleSubmit)
  window.addEventListener('error', handleError)
  window.addEventListener('unhandledrejection', handleError)
  window.addEventListener('pagehide', closeAndFlush)
  window.addEventListener('beforeunload', closeAndFlush)
  window.addEventListener('pageshow', handlePageShow)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      refreshActivePageDuration()
      persistQueue()
    }
  })

  restoreQueue()
  if (queue.length) flush()

  if (app.router) {
    app.router.afterEach((to, from) => {
      finishPage(from)
      flush()
      startPage(to)
    })
    const initializeRouteTracking = () => {
      startPage(getCurrentRoute())
    }
    if (typeof app.router.onReady === 'function') {
      app.router.onReady(initializeRouteTracking)
    } else {
      initializeRouteTracking()
    }
  } else {
    startPage(route)
  }

  inject('recordVisit', {
    track,
    trackAction,
    flush
  })
}
