const state = {
  movies: [],
  genre: 'Barchasi',
};

const grid = document.querySelector('#movieGrid');
const filters = document.querySelector('#filters');
const searchInput = document.querySelector('#searchInput');
const resultCount = document.querySelector('#resultCount');
const emptyState = document.querySelector('#emptyState');
const emptyTitle = document.querySelector('#emptyTitle');
const emptyText = document.querySelector('#emptyText');
const dialog = document.querySelector('#movieDialog');
const playerMount = document.querySelector('#playerMount');

function buildFilters() {
  const genres = ['Barchasi', ...new Set(state.movies.map(movie => movie.genre).filter(Boolean))];
  if (!genres.includes(state.genre)) state.genre = 'Barchasi';
  filters.replaceChildren();

  genres.forEach((genre, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    const selected = genre === state.genre;
    button.className = `filter-btn${selected ? ' selected' : ''}`;
    button.textContent = genre;
    button.setAttribute('aria-pressed', String(selected));
    button.addEventListener('click', () => {
      state.genre = genre;
      filters.querySelectorAll('.filter-btn').forEach(filter => {
        const selected = filter === button;
        filter.classList.toggle('selected', selected);
        filter.setAttribute('aria-pressed', String(selected));
      });
      renderMovies();
    });
    filters.append(button);
  });
}

function safeWebUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const url = new URL(value, window.location.href);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

function createMovieCard(movie) {
  const watchUrl = safeWebUrl(movie.watchUrl);
  const hasBotLink = Boolean(watchUrl);
  const card = document.createElement(hasBotLink ? 'a' : 'article');
  card.className = 'movie-card';

  if (hasBotLink) {
    card.href = watchUrl;
    card.setAttribute('aria-label', `${movie.title}, kino kodi ${movie.code || 'ko‘rsatilmagan'}. Telegram botda olish`);
  } else {
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `${movie.title}, batafsil ko‘rish`);
    card.addEventListener('click', () => openMovie(movie));
    card.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openMovie(movie);
      }
    });
  }

  const poster = document.createElement('div');
  poster.className = `poster-wrap${movie.poster ? '' : ' no-poster'}`;

  if (movie.poster) {
    const image = document.createElement('img');
    image.src = movie.poster;
    image.alt = `${movie.title} filmi posteri`;
    image.loading = 'lazy';
    image.onerror = () => {
      image.remove();
      poster.classList.add('no-poster');
    };
    poster.append(image);
  }

  if (movie.rating && Number.isFinite(Number(movie.rating))) {
    const rating = document.createElement('span');
    rating.className = 'rating';
    const star = document.createElement('span');
    star.textContent = '★';
    rating.append(star, document.createTextNode(String(movie.rating)));
    poster.append(rating);
  }

  const playIcon = document.createElement('span');
  playIcon.className = 'play-overlay';
  playIcon.textContent = '▶';
  playIcon.setAttribute('aria-hidden', 'true');
  poster.append(playIcon);

  const info = document.createElement('div');
  info.className = 'movie-info';

  const titleRow = document.createElement('div');
  titleRow.className = 'movie-title-row';
  const title = document.createElement('span');
  title.className = 'movie-title';
  title.textContent = movie.title || 'Nomsiz kino';
  titleRow.append(title);

  if (movie.year) {
    const year = document.createElement('span');
    year.className = 'movie-year';
    year.textContent = movie.year;
    titleRow.append(year);
  }
  info.append(titleRow);

  if (movie.code) {
    const code = document.createElement('div');
    code.className = 'movie-code';
    code.textContent = `Kino kodi: ${movie.code}`;
    info.append(code);
  }

  const details = [movie.genre, movie.duration].filter(Boolean);
  if (details.length) {
    const subtitle = document.createElement('div');
    subtitle.className = 'movie-sub';
    subtitle.textContent = details.join(' · ');
    info.append(subtitle);
  }

  card.append(poster, info);
  return card;
}

function renderMovies() {
  const query = searchInput.value.trim().toLocaleLowerCase('uz');
  const visibleMovies = state.movies.filter(movie => {
    const matchesGenre = state.genre === 'Barchasi' || movie.genre === state.genre;
    const searchable = `${movie.title || ''} ${movie.genre || ''} ${movie.year || ''} ${movie.code || ''}`.toLocaleLowerCase('uz');
    return matchesGenre && (!query || searchable.includes(query));
  });

  grid.replaceChildren(...visibleMovies.map(createMovieCard));
  resultCount.textContent = `${visibleMovies.length} ta kino`;
  emptyState.hidden = visibleMovies.length > 0;
  grid.hidden = visibleMovies.length === 0;

  if (state.movies.length === 0) {
    emptyTitle.textContent = 'Hozircha kino yo‘q';
    emptyText.textContent = 'Bot katalogiga kino qo‘shilgach, u shu yerda paydo bo‘ladi.';
  } else {
    emptyTitle.textContent = 'Film topilmadi';
    emptyText.textContent = 'Boshqa nom, kod yoki janr bilan qidirib ko‘ring.';
  }
}

function addPlayer(url, title) {
  if (/youtube\.com|youtu\.be/.test(url)) {
    const id = url.match(/(?:youtu\.be\/|v=|embed\/)([\w-]+)/)?.[1];
    if (!id) return false;
    const frame = document.createElement('iframe');
    frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture';
    frame.allowFullscreen = true;
    frame.title = title;
    playerMount.append(frame);
    return true;
  }

  if (/vimeo\.com/.test(url)) {
    const id = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)?.[1];
    if (!id) return false;
    const frame = document.createElement('iframe');
    frame.src = `https://player.vimeo.com/video/${id}?autoplay=1`;
    frame.allow = 'autoplay; fullscreen; picture-in-picture';
    frame.allowFullscreen = true;
    frame.title = title;
    playerMount.append(frame);
    return true;
  }

  if (/\.mp4(?:$|\?)/i.test(url)) {
    const video = document.createElement('video');
    video.src = url;
    video.controls = true;
    video.autoplay = true;
    playerMount.append(video);
    return true;
  }
  return false;
}

function openMovie(movie) {
  const watchUrl = safeWebUrl(movie.watchUrl);
  document.querySelector('#dialogTitle').textContent = movie.title || 'Nomsiz kino';
  document.querySelector('#dialogMeta').textContent = [
    movie.code && `Kod: ${movie.code}`,
    movie.year,
    movie.genre,
    movie.duration,
    movie.rating && Number.isFinite(Number(movie.rating)) && `★ ${movie.rating}`,
  ].filter(Boolean).join(' · ');
  document.querySelector('#dialogDescription').textContent = movie.description || '';

  const link = document.querySelector('#dialogLink');
  playerMount.replaceChildren();
  const hasPlayer = watchUrl && addPlayer(watchUrl, movie.title || 'Kino');
  if (!hasPlayer) {
    const note = document.createElement('div');
    note.className = 'player-placeholder';
    const icon = document.createElement('b');
    icon.textContent = movie.watchUrl ? '↗' : '▶';
    const detail = document.createElement('span');
    detail.textContent = watchUrl
      ? 'To‘liq kinoni Telegram botida oling.'
      : 'Tomosha havolasi hali qo‘shilmagan.';
    note.append(icon, detail);
    playerMount.append(note);
  }

  link.href = watchUrl || '#';
  link.hidden = !watchUrl;
  link.textContent = watchUrl.includes('?start=') ? 'Botda kinoni olish ↗' : 'Tomosha qilish ↗';
  dialog.showModal();
}

function closeMovie() {
  dialog.close();
  playerMount.replaceChildren();
}

document.querySelector('#dialogClose').addEventListener('click', closeMovie);
dialog.addEventListener('click', event => {
  if (event.target === dialog) closeMovie();
});
dialog.addEventListener('close', () => playerMount.replaceChildren());
searchInput.addEventListener('input', renderMovies);

document.querySelector('#searchToggle').addEventListener('click', () => {
  document.querySelector('#searchBox').scrollIntoView({ behavior: 'smooth', block: 'center' });
  searchInput.focus();
});

document.addEventListener('keydown', event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    document.querySelector('#searchBox').scrollIntoView({ behavior: 'smooth', block: 'center' });
    searchInput.focus();
  }
});

document.querySelector('#year').textContent = new Date().getFullYear();

let catalogLoaded = false;
let previousCatalog = '';

async function loadMovies() {
  try {
    const response = await fetch(`./movies.json?v=${Date.now()}`, { cache: 'no-store' });
    if (!response.ok) throw new Error('Katalogni yuklab bo‘lmadi');
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error('Katalog formati noto‘g‘ri');
    const serialized = JSON.stringify(data);
    if (catalogLoaded && serialized === previousCatalog) return;
    state.movies = data;
    previousCatalog = serialized;
    catalogLoaded = true;
    buildFilters();
    renderMovies();
  } catch {
    if (catalogLoaded) return;
    resultCount.textContent = 'Katalog yuklanmadi';
    emptyTitle.textContent = 'Katalog ochilmadi';
    emptyText.textContent = 'Sahifani yangilang yoki sayt GitHub Pages’da e’lon qilinganini tekshiring.';
    emptyState.hidden = false;
  }
}

loadMovies();
window.setInterval(() => {
  if (!document.hidden) loadMovies();
}, 15000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) loadMovies();
});
