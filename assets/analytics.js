(() => {
  if (location.hostname !== 'qiushilu1.github.io' || window.top !== window.self) return;

  // Only the owner's browser needs to remember this preference.
  try {
    if (location.hash === '#analytics-off') localStorage.setItem('skip-analytics', '1');
    if (location.hash === '#analytics-on') localStorage.removeItem('skip-analytics');
    if (localStorage.getItem('skip-analytics')) return;
  } catch {
    // Respect browsers that disable storage.
    return;
  }

  function externalReferrerDomain() {
    if (!document.referrer) return '';
    let source;
    try {
      source = new URL(document.referrer);
    } catch {
      return '';
    }
    const host = source.hostname.replace(/\.$/, '');
    if (!['http:', 'https:'].includes(source.protocol) || host === location.hostname) return '';

    // Keep public hostnames, never paths, queries, credentials, or ports.
    const domain = host.replace(/^www\./, '');
    if (domain.length > 253 || !/\.[a-z]{2,63}$/.test(domain)) return '';
    if (!domain.split('.').every(label =>
      /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) return '';
    if (/\.(localhost|local|lan|home|internal|onion|test|invalid|example|arpa|corp)$/.test(domain)) return '';
    if (/(^|\.)(intranet|internal|private|vpn|localhost)(\.|$)/.test(domain)) return '';
    if (/(^|\.)(?:[0-9a-f]{16,}|[a-z0-9-]{32,}|[0-9]{7,})(\.|$)/.test(domain)) return '';
    return domain;
  }

  function count(path, isClick = false) {
    const url = new URL('https://qiushilu1.goatcounter.com/count');
    url.searchParams.set('p', path);
    if (isClick) {
      url.searchParams.set('e', '1');
      url.searchParams.set('ns', '1');
    } else {
      const domain = externalReferrerDomain();
      if (domain) url.searchParams.set('r', 'https://' + domain);
    }
    if (navigator.webdriver) url.searchParams.set('b', '153');
    fetch(url, {
      mode: 'no-cors',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      cache: 'no-store',
      keepalive: true
    }).catch(() => {});
  }

  const page = document.currentScript.dataset.page;
  function countWhenVisible() {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange', countWhenVisible);
    count(page);
  }
  document.addEventListener('visibilitychange', countWhenVisible);
  countWhenVisible();

  document.addEventListener('paper-animation-played', () => {
    count('paper-animation', true);
  }, { once: true });

  for (const link of document.querySelectorAll('a[data-count-click]')) {
    link.addEventListener('click', () => count(link.dataset.countClick, true));
    link.addEventListener('auxclick', event => {
      if (event.button === 1) count(link.dataset.countClick, true);
    });
  }
})();
