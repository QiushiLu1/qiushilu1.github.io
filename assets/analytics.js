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

    // Report the parent site only. Omit unfamiliar suffixes rather than send a full host.
    const labels = host.split('.');
    const suffix = labels[labels.length - 1];
    const shortSuffixes = 'com org net edu gov ca io ai dev app info site tech de ch nl eu'.split(' ');
    const compoundSuffixes = (
      'ac.uk co.uk org.uk ac.jp ac.kr ac.in ac.nz edu.au edu.cn edu.hk edu.sg edu.tw edu.br edu.mx ' +
      'ab.ca bc.ca mb.ca nb.ca nf.ca nl.ca ns.ca nt.ca nu.ca on.ca pe.ca qc.ca sk.ca yk.ca gc.ca ' +
      'co.io com.io edu.io gov.io mil.io net.io nom.io org.io com.ai net.ai off.ai org.ai'
    ).split(' ');
    const hasCompoundSuffix = compoundSuffixes.includes(labels.slice(-2).join('.'));
    if (!hasCompoundSuffix && !shortSuffixes.includes(suffix)) return '';
    const length = hasCompoundSuffix ? 3 : 2;
    if (labels.length < length) return '';
    const parent = labels[labels.length - length];
    if (!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(parent)) return '';
    return labels.slice(-length).join('.');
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
