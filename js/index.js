/* Catalog page: hero, top-rated rail, search, genre filters, sorting and paging. */

(async function () {
  const PAGE_SIZE = 24;
  const games = await loadGames();
  const mean = meanRating(games);
  const ranked = [...games].sort((a, b) => rankScore(b, mean) - rankScore(a, mean));
  const state = { query: '', genre: 'All', sort: 'rating', shown: PAGE_SIZE };

  renderHero(ranked.find((g) => g.screenshots.length) || ranked[0]);
  renderRail(ranked.slice(0, 12));
  renderGenres();

  $('#search').addEventListener('input', (e) => { state.query = e.target.value; reset(); });
  $('#sort').addEventListener('change', (e) => { state.sort = e.target.value; reset(); });
  $('#more').addEventListener('click', () => { state.shown += PAGE_SIZE; renderGrid(); });
  $('#genres').addEventListener('click', (e) => {
    const chip = e.target.closest('[data-genre]');
    if (!chip) return;
    state.genre = chip.dataset.genre;
    markActiveGenre();
    reset();
  });

  function reset() {
    state.shown = PAGE_SIZE;
    renderGrid();
  }

  function renderHero(game) {
    const bg = game.screenshots[0] || game.icon;
    const blurb = game.description[0] || '';
    const short = blurb.length > 220 ? blurb.slice(0, 217).replace(/\s+\S*$/, '') + '…' : blurb;
    const file = mainFile(game);
    $('#hero').innerHTML = `
      <div class="hero-bg" style="background-image:url('${esc(bg)}')"></div>
      <img class="hero-icon" src="${esc(game.icon)}" alt="">
      <div class="hero-content">
        <span class="eyebrow">Editor's pick · #1 rated</span>
        <h1>${esc(game.title)}</h1>
        <p>${esc(short)}</p>
        <div class="hero-meta">
          ${game.votes > 0 ? `${starsHTML(game.rating)}<b>${game.rating.toFixed(1)}</b><span>${game.votes} ratings</span>` : ''}
          <span>${esc(game.genre)}</span>
          ${file && file.size ? `<span>${esc(file.size)}</span>` : ''}
        </div>
        <div class="hero-actions">
          <a class="btn primary big" href="game.html?id=${game.id}">View details</a>
          ${file ? `<a class="btn ghost big" href="${esc(downloadHref(file))}"${isDirectFile(file) ? ' download referrerpolicy="no-referrer"' : ' target="_blank" rel="noopener"'}>${isDirectFile(file) ? 'Download APK' : 'Open download page'}</a>` : ''}
        </div>
      </div>`;
  }

  function renderRail(list) {
    $('#rail').innerHTML = list.map((g, i) => `
      <a class="rail-card" href="game.html?id=${g.id}">
        <img class="bg" src="${esc(g.screenshots[0] || g.icon)}" alt="" loading="lazy" decoding="async">
        <span class="rank">${String(i + 1).padStart(2, '0')}</span>
        <span class="rc-body">
          <span class="rc-title">${esc(g.title)}</span>
          <span class="rc-meta">${g.votes > 0 ? `${starsHTML(g.rating)} <b>${g.rating.toFixed(1)}</b>` : esc(g.genre)}</span>
        </span>
      </a>`).join('');
  }

  function renderGenres() {
    const counts = new Map();
    games.forEach((g) => counts.set(g.genre, (counts.get(g.genre) || 0) + 1));
    const genres = [...counts].filter(([name]) => name).sort((a, b) => b[1] - a[1]);
    $('#genres').innerHTML = ['All', ...genres.map(([name]) => name)]
      .map((name) => `<button class="chip" type="button" data-genre="${esc(name)}">${esc(name)}${name === 'All' ? '' : ` <small>${counts.get(name)}</small>`}</button>`)
      .join('');
    markActiveGenre();
  }

  function markActiveGenre() {
    document.querySelectorAll('[data-genre]').forEach((chip) => {
      chip.setAttribute('aria-pressed', String(chip.dataset.genre === state.genre));
    });
  }

  function filtered() {
    const q = state.query.trim().toLowerCase();
    let list = games.filter((g) => {
      if (state.genre !== 'All' && g.genre !== state.genre) return false;
      if (!q) return true;
      return [g.title, g.developer, g.genre, ...g.languages].some((v) => (v || '').toLowerCase().includes(q));
    });
    const sorters = {
      rating: (a, b) => rankScore(b, mean) - rankScore(a, mean),
      votes: (a, b) => (b.votes || 0) - (a.votes || 0),
      newest: (a, b) => releaseTime(b) - releaseTime(a),
      name: (a, b) => a.title.localeCompare(b.title),
    };
    return list.sort(sorters[state.sort]);
  }

  function renderGrid() {
    const list = filtered();
    const visible = list.slice(0, state.shown);
    $('#count').textContent = `(${list.length})`;
    $('#grid').innerHTML = visible.length
      ? visible.map(cardHTML).join('')
      : '<p class="empty">No ports match your search.</p>';
    const more = $('#more');
    more.hidden = visible.length >= list.length;
    more.textContent = `Show more (${list.length - visible.length} left)`;
  }

  renderGrid();
})().catch((err) => {
  document.querySelector('#grid').innerHTML = `<p class="empty">${esc(err.message)}</p>`;
});
