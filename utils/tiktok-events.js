const OPT_OUT_COOKIE = 'tt_pixel_opt_out';
const EVENTS_ENDPOINT = '/tiktok/events';

export function createEventId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function isOptedOut(cookies) {
  return cookies && String(cookies.get(OPT_OUT_COOKIE) || '') === '1';
}

export function trackTikTokEvent(ctx, event, properties = {}, options = {}) {
  if (!process.client) return;

  const cookies = ctx && ctx.app ? ctx.app.$cookies : null;
  if (isOptedOut(cookies)) return;

  const eventId = options.event_id || createEventId();
  const timestamp = Math.floor(Date.now() / 1000);
  const url = window.location.href;

  const payload = {
    ...properties,
    event_id: eventId,
    timestamp,
    url
  };

  if (window.ttq && typeof window.ttq.track === 'function') {
    try {
      window.ttq.track(event, payload);
    } catch (e) {
      // swallow
    }
  }

  const body = {
    event,
    event_id: eventId,
    timestamp,
    url,
    properties: {
      ...properties,
      timestamp,
      url
    }
  };

  if (options.user) body.user = options.user;
  if (options.callback) body.callback = options.callback;

  try {
    const json = JSON.stringify(body);
    if (navigator.sendBeacon) {
      navigator.sendBeacon(EVENTS_ENDPOINT, new Blob([json], { type: 'application/json' }));
    } else {
      fetch(EVENTS_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: json,
        keepalive: true
      }).catch(() => {});
    }
  } catch (e) {
    // swallow
  }
}
