(() => {
  const consent = window.WiseDPO;
  if (!consent) return;

  const pixelId = 'DC95K5BC77U26RNL31NG';
  let started = false;
  let granted = false;

  function startPixel() {
    // TikTok's browser base code, initialized after WiseDPO grants marketing.
    window.TiktokAnalyticsObject = 'ttq';
    const queue = window.ttq = window.ttq || [];
    queue.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off',
      'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie',
      'holdConsent', 'revokeConsent', 'grantConsent'];
    queue.setAndDefer = (target, method) => {
      target[method] = (...args) => target.push([method, ...args]);
    };
    for (const method of queue.methods) queue.setAndDefer(queue, method);
    queue.instance = id => {
      const instance = queue._i[id] || [];
      for (const method of queue.methods) queue.setAndDefer(instance, method);
      return instance;
    };
    queue.load = (id, options = {}) => {
      const url = 'https://analytics.tiktok.com/i18n/pixel/events.js';
      queue._i = queue._i || {};
      queue._i[id] = [];
      queue._i[id]._u = url;
      queue._t = queue._t || {};
      queue._t[id] = Date.now();
      queue._o = queue._o || {};
      queue._o[id] = options;
      const sdk = document.createElement('script');
      sdk.async = true;
      sdk.type = 'text/javascript';
      sdk.src = url + '?sdkid=' + id + '&lib=ttq';
      const firstScript = document.getElementsByTagName('script')[0];
      firstScript.parentNode.insertBefore(sdk, firstScript);
    };
    queue.load(pixelId);
    queue.grantConsent();
    queue.page();
  }

  function applyConsent(choice) {
    if (granted === choice.marketing) return;
    granted = choice.marketing;
    if (!granted) {
      if (started) window.ttq.revokeConsent();
    } else if (started) {
      window.ttq.grantConsent();
    } else {
      started = true;
      startPixel();
    }
  }

  consent.onConsentChange(applyConsent);
  applyConsent(consent.getConsent());
})();
