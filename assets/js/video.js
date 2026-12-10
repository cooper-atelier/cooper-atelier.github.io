/* Minimal player for the residency interview video page. */
(() => {
  const video = document.getElementById('video');
  if (!video) return;
  const playPause = document.getElementById('playPause');
  const progress = document.getElementById('progress');
  const volume = document.getElementById('volume');

  const sync = () => { playPause.textContent = video.paused ? '▶' : '❚❚'; };

  const toggle = () => {
    if (video.paused) { video.muted = false; video.play(); } else { video.pause(); }
    sync();
  };

  playPause.addEventListener('click', toggle);
  video.addEventListener('click', toggle);
  video.addEventListener('play', sync);
  video.addEventListener('pause', sync);
  video.addEventListener('timeupdate', () => {
    if (video.duration) progress.value = (video.currentTime / video.duration) * 100;
  });
  progress.addEventListener('input', () => {
    if (video.duration) video.currentTime = (progress.value / 100) * video.duration;
  });
  volume.addEventListener('input', () => { video.volume = Number(volume.value); });
  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    if (e.code === 'Space') { e.preventDefault(); toggle(); }
    if (e.key === 'ArrowRight') video.currentTime += 5;
    if (e.key === 'ArrowLeft') video.currentTime -= 5;
  });
  sync();
})();
