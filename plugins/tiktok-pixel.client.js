const OPT_OUT_COOKIE = 'tt_pixel_opt_out';

function isOptedOut(cookies) {
  return String(cookies.get(OPT_OUT_COOKIE) || '') === '1';
}

function disablePixel() {
  if (window.ttq && window.ttq.disableCookie) {
    window.ttq.disableCookie();
  }
  if (window.ttq && window.ttq.revokeConsent) {
    window.ttq.revokeConsent();
  }
}

export default ({ app }) => {
  if (!process.client) return;

  if (isOptedOut(app.$cookies)) {
    disablePixel();
    return;
  }

  let isFirstRoute = true;
  if (app.router) {
    app.router.afterEach(() => {
      if (isFirstRoute) {
        isFirstRoute = false;
        return;
      }
      if (isOptedOut(app.$cookies)) {
        disablePixel();
        return;
      }
      if (window.ttq && window.ttq.page) {
        window.ttq.page();
      }
    });
  }
};
