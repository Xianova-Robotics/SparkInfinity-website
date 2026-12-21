const $ = (selector) => document.querySelector(selector)
const labels =
  document.documentElement.lang === 'en'
    ? {
        play: 'Play overview video',
        pause: 'Pause overview video',
        playGrid: 'Play the robot comparison',
        pauseGrid: 'Pause the robot comparison',
        copied: 'Copied',
        selected: 'Selected',
      }
    : {
        play: '播放总览视频',
        pause: '暂停总览视频',
        playGrid: '播放九宫格对比视频',
        pauseGrid: '暂停九宫格对比视频',
        copied: '已复制',
        selected: '已选中',
      }

const main = $('#main-video'),
  head = $('#head')
const tasks = document.querySelectorAll('.playlist button')
for (const button of tasks) {
  button.onclick = () => {
    if (button.getAttribute('aria-pressed') === 'false') {
      main.src = button.dataset.video
      delete main.dataset.src
      main.removeAttribute('poster')
      main.setAttribute('aria-label', button.querySelector('b').textContent)
      for (const item of tasks) item.setAttribute('aria-pressed', item === button)
    }
    loadVideo(main)
    playVideo(main)
  }
}

const overview = $('#overview-film')
const sceneFilm = $('#scene-film')
const playVideo = (v) =>
  v.play().catch((err) => {
    if (v !== overview && v !== sceneFilm && err.name !== 'AbortError') v.controls = true
  })
function bindPlayback(video, button, playLabel, pauseLabel) {
  button.onclick = () => {
    if (video.paused) {
      loadVideo(video)
      playVideo(video)
    } else video.pause()
  }
  const updateLabel = () => button.setAttribute('aria-label', video.paused ? playLabel : pauseLabel)
  video.addEventListener('play', updateLabel)
  video.addEventListener('pause', updateLabel)
  updateLabel()
}
bindPlayback(overview, $('#playback'), labels.play, labels.pause)
bindPlayback(sceneFilm, $('#scene-playback'), labels.playGrid, labels.pauseGrid)

const wrists = [...document.querySelectorAll('.views video')].slice(1)
const sync = () =>
  wrists.forEach((v) => {
    if (v.readyState > 0 && Math.abs(v.currentTime - head.currentTime) > 0.08)
      v.currentTime = head.currentTime
  })
head.onplay = () => {
  sync()
  wrists.forEach(playVideo)
}
head.onpause = () => wrists.forEach((v) => v.pause())
head.ontimeupdate = head.onseeking = sync
head.onratechange = () => wrists.forEach((v) => (v.playbackRate = head.playbackRate))

// Load the three synchronized views together. Only the overview is requested on first paint.
function loadVideo(video) {
  if (video.dataset.src) {
    video.src = video.dataset.src
    delete video.dataset.src
  }
  if (video === head) wrists.forEach(loadVideo)
}
const preload = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue
      loadVideo(target)
      preload.unobserve(target)
    }
  },
  { rootMargin: '300px 0px' },
)
preload.observe(sceneFilm)
preload.observe(head)
preload.observe(main)

// Pause off-screen films. A manual pause lasts until the user requests playback.
const visible = new Set(),
  pausedByViewer = new Set(),
  automaticPause = new WeakSet()
const films = [overview, sceneFilm, head, main]
function refresh() {
  for (const v of films) {
    if (visible.has(v) && !document.hidden) {
      loadVideo(v)
      if (!pausedByViewer.has(v) && v.paused) playVideo(v)
    } else if (!v.paused) {
      automaticPause.add(v)
      v.pause()
    }
  }
}
const observer = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (e.intersectionRatio >= 0.22) visible.add(e.target)
      else visible.delete(e.target)
    }
    refresh()
  },
  { threshold: [0, 0.22] },
)
for (const v of films) {
  v.addEventListener('pause', () => {
    if (!automaticPause.delete(v) && visible.has(v) && !document.hidden && !v.ended) pausedByViewer.add(v)
  })
  v.addEventListener('play', () => {
    pausedByViewer.delete(v)
    if (!visible.has(v)) refresh()
  })
  observer.observe(v)
}
for (const v of wrists) {
  v.addEventListener('play', () => {
    if (head.paused) v.pause()
  })
}
document.addEventListener('visibilitychange', refresh)
// Paired execution success percentages in the same order as the results CSV.
$('#bars').innerHTML = [
  ['XHand1', 72.5, 91.25],
  ['Sharpa Wave', 82.5, 96.25],
  ['DexH13', 38.75, 66.25],
  ['WUJI', 41.25, 71.25],
]
  .map(
    ([hand, x, y]) =>
      '<div class="pair"><b>' +
      hand +
      '</b><div>' +
      [x, y]
        .map((v) => '<div class="bar"><i style="width:' + v + '%"></i>' + v.toFixed(2) + '%</div>')
        .join('') +
      '</div></div>',
  )
  .join('')
$('#copy-bib').onclick = async function () {
  const bib = $('pre')
  try {
    await navigator.clipboard.writeText(bib.innerText)
    this.textContent = labels.copied
  } catch {
    getSelection().selectAllChildren(bib)
    this.textContent = document.execCommand('copy') ? labels.copied : labels.selected
  }
}
