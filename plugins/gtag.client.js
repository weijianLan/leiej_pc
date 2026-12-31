const DEFAULT_MEASUREMENT_ID = 'G-Y5QS6TE8JS'

function pageView(route) {
  if (typeof window.gtag !== 'function' || typeof document === 'undefined') return
  const currentRoute = route || {}
  window.gtag('event', 'page_view', {
    page_path: currentRoute.fullPath || window.location.pathname,
    page_title: document.title,
    page_location: window.location.href
  })
}

export function installGa4(app, inject) {
  if (!process.client) return

  const measurementId = process.env.GOOGLE_ANALYTICS_ID || DEFAULT_MEASUREMENT_ID
  window.dataLayer = window.dataLayer || []
  window.gtag = window.gtag || function gtag() {
    window.dataLayer.push(arguments)
  }

  if (!window.__LEIEJ_GA4_INITIALIZED) {
    window.__LEIEJ_GA4_INITIALIZED = true
    window.gtag('js', new Date())
    window.gtag('config', measurementId, { send_page_view: false })

    if (!document.getElementById('leiej-ga4-loader')) {
      const script = document.createElement('script')
      script.id = 'leiej-ga4-loader'
      script.async = true
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
      document.head.appendChild(script)
    }
  }

  inject('gaEvent', (eventName, parameters = {}) => {
    if (typeof window.gtag !== 'function' || !eventName) return false
    try {
      window.gtag('event', eventName, parameters)
      return true
    } catch (error) {
      return false
    }
  })

  if (!app || !app.router || window.__LEIEJ_GA4_ROUTER_INITIALIZED) return
  window.__LEIEJ_GA4_ROUTER_INITIALIZED = true

  let initialRoutePending = true
  app.router.afterEach(route => {
    if (initialRoutePending) return
    pageView(route)
  })
  app.router.onReady(() => {
    pageView(app.router.currentRoute)
    initialRoutePending = false
  })
}

export default ({ app }, inject) => installGa4(app, inject)
