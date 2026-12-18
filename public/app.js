(() => {
  const topics = [
    { key: 'Quotes', label: 'QUOTES', shortcut: 'Q' },
    { key: 'Fruits', label: 'FRUITS AND VEGETABLES', shortcut: 'F' },
    { key: 'Colors', label: 'COLORS', shortcut: 'C' },
    { key: 'Countries', label: 'COUNTRIES', shortcut: 'N' },
    { key: 'People', label: 'CELEBRITIES', shortcut: 'P' },
    { key: 'Marvel', label: 'MARVEL', shortcut: 'M' }
  ].filter(topic => HANGMAN_WORDS[topic.key]);
  const themes = [
    { key: 'People', lives: 10 }, { key: 'Classic', lives: 6 },
    { key: 'Harry Potter', lives: 7 }, { key: 'Marvel', lives: 8 },
    { key: 'John Wick', lives: 3 }
  ];
  const clips = {
    'Harry Potter': [
      'Harry Potter - Lily.mp4','Harry Potter - Hedwig.mp4','Harry Potter - Dumbledore.mp4',
      'Harry Potter - Dobby.mp4','Harry Potter - Sirius.mp4','Harry Potter - Snape.mp4','Harry Potter - Cedric.mp4'
    ],
    Marvel: [
      'Marvel - Space Stone.mp4','Marvel - Loki.mp4','Marvel - Soul Stone.mp4','Marvel - Reality Stone.mp4',
      'Marvel - Stabbing Tony.mp4','Marvel - Time Stone.mp4','Marvel - Mind Stone.mp4','Marvel - The Snap.mp4'
    ],
    'John Wick': ['John Wick - Dog (partial).mp4']
  };
  const winClips = { Marvel: 'Marvel - Tony Snap.mp4', 'Harry Potter': 'Harry Potter - Voldemort.mp4' };
  const $ = selector => document.querySelector(selector);
  const stage = $('.stage'), video = $('#scene-video'), still = $('#scene-still');
  let profile = loadProfile(), view = 'player', currentTopic = topics[0]?.key || 'Quotes';
  let currentTheme = localStorage.getItem('hangman-theme') || 'People';
  if (!themes.some(theme => theme.key === currentTheme)) currentTheme = 'People';
  let answer = '', guesses = new Set(), misses = 0, seconds = 62, gameTimer = null, ended = false, roundWon = false, lastWord = '';

  function loadProfile() {
    try {
      const profiles = JSON.parse(localStorage.getItem('hangman-profiles')) || {};
      const active = localStorage.getItem('hangman-current');
      if (active && profiles[active]) return profiles[active];
      const legacy = JSON.parse(localStorage.getItem('hangman-profile'));
      return legacy || { name: '', score: 0, wins: 0 };
    } catch { return { name: '', score: 0, wins: 0 }; }
  }
  function saveProfile() {
    const key = profile.name.trim().toLowerCase();
    try {
      const profiles = JSON.parse(localStorage.getItem('hangman-profiles')) || {};
      profiles[key] = profile; localStorage.setItem('hangman-profiles', JSON.stringify(profiles));
      localStorage.setItem('hangman-current', key); localStorage.setItem('hangman-profile', JSON.stringify(profile));
    } catch { localStorage.setItem('hangman-profile', JSON.stringify(profile)); }
  }
  function setView(name) {
    view = name; stage.dataset.view = name;
    document.querySelectorAll('.screen').forEach(screen => screen.hidden = screen.id !== `${name}-screen`);
  }
  function showMenu() {
    clearInterval(gameTimer); video.pause(); setView('menu');
    $('#player-greeting').textContent = profile.name.toUpperCase(); $('#score-value').textContent = profile.score;
  }
  function action(name) {
    if (name === 'player') { $('#player-name').value = profile.name; setView('player'); $('#player-name').focus(); }
    if (name === 'menu') showMenu();
    if (name === 'topics') setView('topics');
    if (name === 'themes') setView('themes');
    if (name === 'records') { $('#record-name').textContent = profile.name.toUpperCase(); $('#record-score').textContent = profile.score; $('#record-wins').textContent = profile.wins; setView('records'); }
    if (name === 'help') setView('help');
  }
  function makeOptions() {
    $('#topic-list').replaceChildren(...topics.map(topic => {
      const button = document.createElement('button'); button.className = 'paper-button selection-option';
      button.innerHTML = `<span class="shortcut">${topic.shortcut}</span><span>${topic.label}</span>`;
      button.addEventListener('click', () => { currentTopic = topic.key; newRound(); }); return button;
    }));
    $('#theme-list').replaceChildren(...themes.map(theme => {
      const button = document.createElement('button'); button.className = 'paper-button selection-option';
      button.innerHTML = `<span class="shortcut">${theme.key === currentTheme ? '●' : '○'}</span><span class="${theme.key === currentTheme ? 'selected' : ''}">${theme.key.toUpperCase()}</span><small>${theme.lives} LIVES</small>`;
      button.addEventListener('click', () => { currentTheme = theme.key; localStorage.setItem('hangman-theme', currentTheme); makeOptions(); showMenu(); }); return button;
    }));
  }
  function makeLetters() {
    $('#letters').replaceChildren(...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(letter => {
      const button = document.createElement('button'); button.className = 'letter-key'; button.type = 'button'; button.textContent = letter;
      button.setAttribute('aria-label', `Guess ${letter}`); button.addEventListener('click', () => guess(letter)); return button;
    }));
  }
  function showImage(src) {
    video.pause(); video.removeAttribute('src'); video.load(); video.style.display = 'none';
    still.style.display = 'block'; still.src = src;
  }
  function showClip(theme, index) {
    const files = clips[theme] || [];
    if (!files.length) return;
    const file = files[Math.min(Math.max(index, 0), files.length - 1)];
    still.style.display = 'none'; video.style.display = 'block'; video.src = `/Videos/${encodeURIComponent(theme)}/${encodeURIComponent(file)}`;
    video.load(); video.play().catch(() => { still.style.display = 'block'; });
  }
  function renderScene() {
    if (currentTheme === 'People') {
      const person = { 'SCARLETT JOHANNSON': 'SCARLETT JOHNANNSON', 'CILL GATES': 'BILL GATES' }[answer] || answer;
      showImage(`/assets/people/${encodeURIComponent(person + '.jpg')}`); return;
    }
    if (currentTheme === 'Classic') { showImage(`/assets/frames/classic/${roundWon ? 'Hangman-Win.png' : `Hangman-${Math.min(misses, 6)}.png`}`); return; }
    if (roundWon && winClips[currentTheme]) { showClipFile(currentTheme, winClips[currentTheme]); return; }
    if (misses === 0) {
      const base = currentTheme === 'Harry Potter' ? 'harry-potter' : currentTheme.toLowerCase().replace(' ', '-');
      showImage(`/assets/frames/${base}/Null.jpg`); return;
    }
    showClip(currentTheme, misses - 1);
  }
  function showClipFile(theme, file) {
    still.style.display = 'none'; video.style.display = 'block'; video.src = `/Videos/${encodeURIComponent(theme)}/${encodeURIComponent(file)}`;
    video.load(); video.play().catch(() => { still.style.display = 'block'; });
  }
  function renderWord(reveal = false) {
    $('#word').replaceChildren(...[...answer].map(char => {
      const slot = document.createElement('span'); slot.className = 'word-slot';
      if (char === ' ') { slot.classList.add('space'); return slot; }
      slot.textContent = reveal || !/[A-Z]/.test(char) || guesses.has(char) ? char : '';
      return slot;
    }));
  }
  function newRound() {
    clearInterval(gameTimer); ended = false; roundWon = false; misses = 0; guesses = new Set(); seconds = 62;
    const bank = HANGMAN_WORDS[currentTopic];
    let candidate = bank[Math.floor(Math.random() * bank.length)].toUpperCase().replaceAll('-', ' ');
    if (bank.length > 1 && candidate === lastWord) candidate = bank[(bank.indexOf(candidate.replaceAll(' ', '-')) + 1 + bank.length) % bank.length].toUpperCase().replaceAll('-', ' ');
    answer = candidate; lastWord = answer;
    const theme = themes.find(item => item.key === currentTheme) || themes[0];
    $('#lives').textContent = theme.lives; $('#time').textContent = seconds; $('#game-status').textContent = '';
    $('#round-result').hidden = true; makeLetters(); renderWord(); setView('game'); renderScene();
    gameTimer = setInterval(() => { seconds--; $('#time').textContent = seconds; if (seconds <= 0) finish(false, true); }, 1000);
  }
  function guess(letter) {
    if (view !== 'game' || ended || guesses.has(letter)) return;
    guesses.add(letter); const button = [...$('#letters').children].find(key => key.textContent === letter); button.disabled = true;
    const correct = answer.includes(letter);
    if (correct) button.classList.add('right');
    else { button.classList.add('wrong'); misses++; }
    const lives = (themes.find(theme => theme.key === currentTheme) || themes[0]).lives;
    $('#lives').textContent = Math.max(0, lives - misses); renderWord(); if (!correct) renderScene();
    if ([...answer].every(char => !/[A-Z]/.test(char) || guesses.has(char))) finish(true);
    else if (misses >= lives) finish(false);
    else $('#game-status').textContent = '';
  }
  function finish(won, timedOut = false) {
    if (ended) return; ended = true; roundWon = won; clearInterval(gameTimer); renderWord(!won);
    if (won) { const earned = Math.max(10, seconds); profile.score += earned; profile.wins++; saveProfile(); }
    $('#result-title').textContent = won ? 'YOU WON!' : timedOut ? 'TIME IS UP!' : 'GAME OVER';
    $('#result-word').textContent = `THE WORD WAS: ${answer}`;
    $('#result-points').textContent = won ? `YOU EARNED ${Math.max(10, seconds)} POINTS` : 'GOOD LUCK NEXT TIME';
    $('#round-result').hidden = false; if (won) renderScene();
    $('#letters').querySelectorAll('button').forEach(button => button.disabled = true);
  }
  function enterPlayer() {
    const name = $('#player-name').value.trim().slice(0, 18);
    if (!name) { $('#player-name').focus(); return; }
    if (name.toLowerCase() !== profile.name.toLowerCase()) {
      try { const profiles = JSON.parse(localStorage.getItem('hangman-profiles')) || {}; profile = profiles[name.toLowerCase()] || { name, score: 0, wins: 0 }; }
      catch { profile = { name, score: 0, wins: 0 }; }
    }
    profile.name = name;
    saveProfile(); showMenu();
  }

  makeOptions(); makeLetters();
  $('.ornate-frame').setAttribute('draggable', 'false');
  $('#enter-game').addEventListener('click', enterPlayer);
  $('#player-name').addEventListener('keydown', event => { if (event.key === 'Enter') enterPlayer(); });
  document.querySelectorAll('[data-action]').forEach(button => button.addEventListener('click', () => action(button.dataset.action)));
  $('#next-round').addEventListener('click', newRound); $('#result-menu').addEventListener('click', showMenu);
  document.addEventListener('keydown', event => {
    if (view === 'player' && event.key === 'Enter') return enterPlayer();
    if (event.key === 'Escape') { if (view === 'game') showMenu(); else if (view !== 'menu' && view !== 'player') showMenu(); return; }
    if (view === 'game' && /^[a-z]$/i.test(event.key)) guess(event.key.toUpperCase());
    if (view === 'topics') { const topic = topics.find(item => item.shortcut.toLowerCase() === event.key.toLowerCase()); if (topic) { currentTopic = topic.key; newRound(); } }
    if (view === 'menu') { const keys = { p:'topics', t:'themes', r:'records', h:'help' }; if (keys[event.key.toLowerCase()]) action(keys[event.key.toLowerCase()]); }
  });
  if (profile.name) showMenu(); else { setView('player'); $('#player-name').focus(); }
})();
