const zh = document.documentElement.lang.startsWith('zh');
const languageLink = document.querySelector('.language a');
const otherLanguage = languageLink.getAttribute('href');
function updateLanguageLink() {
  const file = location.protocol === 'file:' ? 'index.html' : '';
  languageLink.href = otherLanguage + file + location.hash;
}
window.addEventListener('hashchange', updateLanguageLink);
updateLanguageLink();

const get = selector => document.querySelector(selector);
const glove = get('#glove');
const head = get('#head');
const wrists = [...document.querySelectorAll('.views video')].slice(1);
const play = video => video.play().catch(() => {});

glove.onplay = () => head.pause();
glove.onended = () => {
  head.currentTime = 0;
  play(head);
};
function sync(force = false) {
  for (const camera of wrists) {
    if (force || Math.abs(camera.currentTime - head.currentTime) > .09) {
      camera.currentTime = head.currentTime;
    }
  }
}
head.onplay = () => {
  glove.pause();
  sync(true);
  wrists.forEach(play);
};
head.onpause = () => {
  wrists.forEach(video => video.pause());
  sync(true);
};
head.onseeking = () => sync(true);
head.ontimeupdate = () => sync();
head.onratechange = () => wrists.forEach(video => video.playbackRate = head.playbackRate);

const dialog = get('dialog');
for (const image of document.querySelectorAll('figure img')) {
  image.tabIndex = 0;
  image.setAttribute('role', 'button');
  image.setAttribute('aria-label', (zh ? '放大图片 · ' : 'Enlarge image · ') + image.alt);
  image.onclick = () => {
    get('#large').src = image.src;
    get('#large').alt = get('#caption').textContent = image.alt;
    dialog.showModal();
  };
  image.onkeydown = event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      image.click();
    }
  };
}
get('dialog button').onclick = () => dialog.close();
dialog.onclick = event => {if (event.target === dialog) dialog.close()};
get('#copyBib').onclick = async () => {
  const bib = get('#bibtex');
  const label = get('#copyBib span');
  let copied;
  try {
    await navigator.clipboard.writeText(bib.textContent);
    copied = true;
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(bib);
    copied = document.execCommand('copy');
    if (copied) selection.removeAllRanges();
  }
  label.textContent = copied ? (zh ? '已复制' : 'Copied') : (zh ? '按 Ctrl/Cmd + C 复制' : 'Press Ctrl/Cmd + C');
  setTimeout(() => label.textContent = zh ? '复制' : 'Copy', 2500);
};

// At most one excerpt moves. Keep the other task frames visible for comparison.
const films = [...document.querySelectorAll('.film')];
const player = get('#player');
const movie = get('#full-film');
const chapters = [...player.querySelectorAll('.chapters button')];
const togglePreviews = get('#previews');
const visible = new Set();
let previewsEnabled = !matchMedia('(prefers-reduced-motion: reduce)').matches
  && !navigator.connection?.saveData;
let activePreview = null;
let currentFilm = 0;
let starts = [];
let hovered = null;

function preview(link) {
  if (!previewsEnabled || document.hidden || player.open || dialog.open) link = null;
  const next = link?.querySelector('video') || null;
  if (activePreview === next) return;
  if (activePreview) {
    activePreview.pause();
    activePreview.load(); // restore its action poster
  }
  activePreview = next;
  if (next) play(next);
}
function updatePreview() {
  togglePreviews.textContent = previewsEnabled
    ? (zh ? '暂停预览' : 'Pause previews')
    : (zh ? '播放预览' : 'Play previews');
  preview(hovered || films.find(f => visible.has(f)));
}
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.intersectionRatio >= .6) visible.add(entry.target);
    else visible.delete(entry.target);
  }
  if (!visible.has(hovered)) hovered = null;
  updatePreview();
}, {threshold: [.6]});
togglePreviews.hidden = false;
togglePreviews.onclick = () => {
  previewsEnabled = !previewsEnabled;
  updatePreview();
};
document.addEventListener('visibilitychange', updatePreview);
dialog.addEventListener('close', updatePreview);
dialog.addEventListener('toggle', updatePreview);

films.forEach((link, index) => {
  observer.observe(link);
  link.onpointerenter = event => {
    if (event.pointerType === 'mouse') {
      hovered = link;
      updatePreview();
    }
  };
  link.onpointerleave = () => { hovered = null; };
  link.querySelector('video').onended = event => {
    if (event.target !== activePreview) return;
    const order = films.slice(index + 1).concat(films.slice(0, index + 1));
    preview(null);
    preview(hovered || order.find(f => visible.has(f)));
  };
  link.onclick = event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    preview(null);
    head.pause();
    glove.pause();
    player.showModal();
    showFilm(index);
  };
});

function selectChapter() {
  const current = starts.filter(t => movie.currentTime >= t).length - 1;
  chapters.forEach((button, i) => {
    if (current === i) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
}
function showFilm(index) {
  currentFilm = (index + films.length) % films.length;
  const link = films[currentFilm];
  starts = link.dataset.times.split(' ').map(Number);
  const title = link.querySelector('strong').textContent;
  get('#film-title').textContent = title;
  movie.setAttribute('aria-label', title);
  get('#film-detail').textContent = link.querySelector('.description').textContent;
  get('#position').textContent = (currentFilm + 1) + ' / ' + films.length;
  movie.src = link.href;
  selectChapter();
  play(movie);
}
movie.ontimeupdate = selectChapter;
chapters.forEach((button, index) => {
  button.onclick = () => {
    movie.currentTime = starts[index];
    play(movie);
  };
});
get('#previous').onclick = () => showFilm(currentFilm - 1);
get('#next').onclick = () => showFilm(currentFilm + 1);
get('#close-player').onclick = () => player.close();
player.onclick = e => {if (e.target === player) player.close()};
player.onclose = () => {
  movie.pause();
  movie.removeAttribute('src');
  movie.load();
  updatePreview();
};
