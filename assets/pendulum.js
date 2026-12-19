(() => {
  const player = document.getElementById('player');
  const video = player.querySelector('video');
  const poster = document.getElementById('poster');
  const screen = document.getElementById('movie');
  const play = document.getElementById('play');
  const zoom = document.getElementById('zoomFig');
  const track = document.getElementById('track');
  const clock = document.getElementById('clock');
  const controls = player.querySelector('.playerbar');
  const fallback = document.getElementById('noVideo');
  if (!video.canPlayType('video/mp4') && !video.canPlayType('video/webm')) return;

  const labels = {
    ready: 'Play animation', running: 'Pause animation',
    paused: 'Resume animation', ended: 'Replay animation'
  };
  let requested = false;
  let dragging = false;
  let wasPlaying = false;
  let failed = false;
  let pendingTime = null;

  function state(key) {
    player.dataset.state = key;
    for (const button of [play, screen]) button.setAttribute('aria-label', labels[key]);
    video.hidden = key === 'ready' || key === 'ended';
    poster.hidden = !video.hidden;
  }

  function timeLabel(t) {
    return '0:' + String(Math.round(t)).padStart(2, '0');
  }

  function showTime(t) {
    const duration = Number(track.max);
    track.value = t;
    track.style.setProperty('--fill', (100 * t / duration) + '%');
    track.setAttribute('aria-valuetext', t.toFixed(1) + ' seconds');
    clock.textContent = timeLabel(t) + ' / ' + timeLabel(duration);
  }

  function enlarge(on) {
    const figure = player.parentElement;
    if (on) figure.style.minHeight = figure.offsetHeight + 'px';
    else figure.style.removeProperty('min-height');
    document.body.classList.toggle('expanded', on);
    player.classList.toggle('large', on);
    zoom.title = on ? 'Return to paper' : 'Enlarge figure';
    zoom.setAttribute('aria-label', zoom.title);
    zoom.focus({ preventScroll: true });
  }

  function unavailable() {
    failed = true;
    if (player.classList.contains('large')) enlarge(false);
    state('ready');
    controls.hidden = true;
    screen.disabled = true;
    fallback.hidden = false;
  }

  function resume() {
    const promise = video.play();
    if (promise) promise.catch(error => {
      if (error.name !== 'AbortError') unavailable();
    });
  }

  function toggle() {
    if (!video.paused) {
      video.pause();
      return;
    }
    if (video.ended) video.currentTime = 0;
    const bounds = player.getBoundingClientRect();
    if (!player.classList.contains('large') && (bounds.top < 0 || bounds.bottom > innerHeight)) {
      player.scrollIntoView({ block: 'center' });
    }
    requested = true;
    resume();
  }

  screen.addEventListener('click', toggle);
  play.addEventListener('click', toggle);
  video.addEventListener('playing', () => {
    if (document.hidden || failed) {
      video.pause();
      return;
    }
    state('running');
    if (requested) {
      requested = false;
      document.dispatchEvent(new Event('paper-animation-played'));
    }
  });
  video.addEventListener('pause', () => {
    if (!video.ended && !failed && !video.hidden) state('paused');
  });
  video.addEventListener('ended', () => {
    state('ended');
    showTime(Number(track.max));
  });
  video.addEventListener('timeupdate', () => {
    if (!dragging && pendingTime === null) showTime(video.currentTime);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) video.pause();
  });
  video.addEventListener('error', unavailable);
  // Browsers can report an unsupported format on the last source instead.
  video.querySelector('source:last-child').addEventListener('error', unavailable);

  function seek(time) {
    pendingTime = null;
    video.currentTime = Math.max(0, Math.min(time, video.duration - 0.001));
    state(video.paused ? 'paused' : 'running');
  }

  video.addEventListener('loadedmetadata', () => {
    if (Number.isFinite(video.duration) && video.duration > 0) track.max = video.duration;
    if (pendingTime !== null) seek(pendingTime);
  });
  track.addEventListener('pointerdown', () => {
    dragging = true;
    wasPlaying = !video.paused;
    if (wasPlaying) video.pause();
  });
  track.addEventListener('input', () => {
    const time = Number(track.value);
    showTime(time);
    if (video.readyState >= 1) seek(time);
    else {
      const firstSeek = pendingTime === null;
      pendingTime = time;
      if (firstSeek) video.load();
    }
  });
  function endDrag() {
    if (!dragging) return;
    dragging = false;
    if (wasPlaying && !failed) resume();
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  zoom.addEventListener('click', () => enlarge(!player.classList.contains('large')));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && player.classList.contains('large')) enlarge(false);
  });
  state('ready');
  showTime(0);
  screen.disabled = false;
  controls.hidden = false;
  fallback.hidden = true;
})();
