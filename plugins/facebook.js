const DEFAULT_PIXEL_IDS = ['1609002216333264', '1114437263704074'];

function getPixelIds() {
  const raw = process.env.FACEBOOK_PIXEL_IDS || process.env.FACEBOOK_PIXEL_ID;
  if (!raw) return DEFAULT_PIXEL_IDS;
  const list = String(raw)
    .split(',')
    .map(item => item.trim())
    .filter(Boolean);
  return list.length ? Array.from(new Set(list)) : DEFAULT_PIXEL_IDS;
}

export default ({ app: { router } }, inject) => {
  if (!process.client) return;

  !function (f, b, e, v, n, t, s) {
    if (f.fbq) return;
    n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = '2.0';
    n.queue = [];
    t = b.createElement(e);
    t.async = true;
    t.src = v;
    const insert = () => {
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    };
    const schedule = () => {
      if (f.requestIdleCallback) f.requestIdleCallback(insert, { timeout: 2000 });
      else f.setTimeout(insert, 0);
    };
    // fbq already queues every funnel event while the optional SDK waits for UI resources.
    if (b.readyState === 'complete') schedule();
    else f.addEventListener('load', schedule, { once: true });
  }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');

  inject('faceBook_point', () => {});

  if (window.__LEIEJ_FB_INITIALIZED) return
  window.__LEIEJ_FB_INITIALIZED = true

  getPixelIds().forEach(pixelId => {
    window.fbq('init', pixelId);
  });

  const sendPageView = route => {
    if (typeof window.fbq !== 'function') return
    window.fbq('track', 'PageView', {
      page_path: route && route.fullPath ? route.fullPath : window.location.pathname,
      page_title: document.title
    })
  }

  let initialRoutePending = true
  router.afterEach(route => {
    if (initialRoutePending) return
    sendPageView(route)
  })
  router.onReady(() => {
    sendPageView(router.currentRoute)
    initialRoutePending = false
  })
};
