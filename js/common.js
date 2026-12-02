/* Shared helpers for PortArena. */

const CONFIG = {
  // Set to "your-username/your-repo" to enable "Report on GitHub" links.
  githubRepo: '',
};

const $ = (selector, root = document) => root.querySelector(selector);

// Escape text before inserting it into HTML.
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

let gamesPromise = null;
function loadGames() {
  gamesPromise ??= fetch('data/games.json').then((res) => {
    if (!res.ok) throw new Error(`Could not load games (HTTP ${res.status})`);
    return res.json();
  });
  return gamesPromise;
}

// Average rating across all games, used as the prior for ranking.
function meanRating(games) {
  const rated = games.filter((g) => g.votes > 0 && g.rating);
  return rated.reduce((sum, g) => sum + g.rating, 0) / (rated.length || 1);
}

// Bayesian average: a game needs many votes before its own rating counts fully.
function rankScore(game, mean) {
  const prior = 25;
  const votes = game.votes || 0;
  return ((game.rating || 0) * votes + mean * prior) / (votes + prior);
}

// "14.11.2026" -> timestamp, unknown dates sort last.
function releaseTime(game) {
  const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(game.date || '');
  return m ? Date.UTC(+m[3], +m[2] - 1, +m[1]) : 0;
}

// The main APK file for a game (falls back to the first file of any type).
function mainFile(game) {
  return game.downloads.find((d) => d.type === 'APK') || game.downloads[0] || null;
}

// Only treat URLs ending in a recognizable file extension as direct downloads.
// Some APKVision entries point to external share pages (for example Gofile).
function isDirectFile(download) {
  if (!download || download.url === download.pageUrl) return false;
  try {
    return /\.(?:apk|xapk|apks|obb|7z|zip|rar|tar\.xz|gz|iso|xiso|rvz|romfs|nsp|xci|nds|gba|ipa|pkg|bin|dat|exe)$/i.test(new URL(download.url).pathname);
  } catch {
    return false;
  }
}

function downloadHref(download) {
  if (!isDirectFile(download)) return download?.pageUrl || download?.url || '#';
  return download.url.replace(/&#0*39;|&#x0*27;/gi, "'");
}

function starsHTML(rating) {
  const pct = Math.max(0, Math.min(100, (rating / 5) * 100));
  return `<span class="stars" role="img" aria-label="${rating.toFixed(1)} out of 5">`
    + `<span class="stars-off" aria-hidden="true">★★★★★</span>`
    + `<span class="stars-on" style="width:${pct}%" aria-hidden="true">★★★★★</span></span>`;
}

function cardHTML(game) {
  const file = mainFile(game);
  const rating = game.votes > 0 && game.rating
    ? `${starsHTML(game.rating)}<b>${game.rating.toFixed(1)}</b>`
    : '<i>Not rated yet</i>';
  return `<a class="card" href="game.html?id=${game.id}">
    <span class="card-art"><img src="${esc(game.icon)}" alt="" loading="lazy" decoding="async"></span>
    <span class="card-info">
      <span class="card-title">${esc(game.title)}</span>
      <span class="card-sub">${esc(game.genre)}${game.version ? ' · ' + esc(game.version) : ''}</span>
      <span class="card-foot">${rating}${file && file.size ? `<em>${esc(file.size)}</em>` : ''}</span>
    </span>
  </a>`;
}

const store = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full or disabled */ }
  },
};
