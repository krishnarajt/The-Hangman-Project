(() => {
  const categories = Object.keys(HANGMAN_WORDS);
  const category = document.querySelector('#category');
  const keyboard = document.querySelector('#keyboard');
  const wordView = document.querySelector('#word');
  const message = document.querySelector('#message');
  const video = document.querySelector('#scene-video');
  const scene = document.querySelector('#scene');
  const sceneLabel = document.querySelector('#scene-label');
  const sceneNote = document.querySelector('#scene-note');
  const parts = ['head', 'body', 'arm1', 'arm2', 'leg1', 'leg2'];
  let answer = '', guesses = new Set(), misses = 0, seconds = 60, timer = null, ended = false;
  const clips = {
    Marvel: ['/Videos/Marvel/Marvel%20-%20The%20Snap.mp4','/Videos/Marvel/Marvel%20-%20Tony%20Snap.mp4','/Videos/Marvel/Marvel%20-%20Loki.mp4'],
    'Harry Potter': ['/Videos/Harry%20Potter/Harry%20Potter%20-%20Dobby.mp4','/Videos/Harry%20Potter/Harry%20Potter%20-%20Snape.mp4','/Videos/Harry%20Potter/Harry%20Potter%20-%20Dumbledore.mp4'],
    'John Wick': ['/Videos/John%20Wick/John%20Wick%20-%20Dog%20(partial).mp4']
  };
  categories.forEach(name => category.add(new Option(name, name)));
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(letter => {
    const button = document.createElement('button'); button.className = 'key'; button.textContent = letter; button.type = 'button'; button.dataset.letter = letter;
    button.addEventListener('click', () => guess(letter)); keyboard.append(button);
  });
  function renderWord(reveal = false) {
    wordView.replaceChildren(...[...answer].map(ch => {
      const slot = document.createElement('span');
      if (ch === ' ') { slot.className = 'letter-slot space'; return slot; }
      slot.className = 'letter-slot'; slot.textContent = reveal || guesses.has(ch) ? ch : ''; return slot;
    }));
  }
  function setClip() {
    const options = clips[category.value] || [];
    if (!options.length) { video.pause(); video.removeAttribute('src'); scene.classList.remove('has-video'); return; }
    video.src = options[Math.floor(Math.random() * options.length)]; video.load(); scene.classList.add('has-video');
    video.play().catch(() => {});
  }
  function finish(win, timedOut = false) {
    ended = true; clearInterval(timer); renderWord(!win);
    message.textContent = timedOut ? `Time's up! The word was ${answer}.` : win ? 'You got it! Nicely done.' : `Out of chances! The word was ${answer}.`;
    message.className = `message ${win ? 'win' : 'lose'}`;
    sceneLabel.textContent = win ? 'WORD FOUND' : 'ROUND OVER'; sceneNote.textContent = win ? 'A very good guess.' : 'There is always another round.';
    document.querySelector('#play-again').hidden = false;
    keyboard.querySelectorAll('button').forEach(button => button.disabled = true);
  }
  function guess(letter) {
    if (ended || guesses.has(letter)) return;
    guesses.add(letter); const button = keyboard.querySelector(`[data-letter="${letter}"]`); button.disabled = true;
    if (answer.includes(letter)) { button.classList.add('hit'); renderWord(); }
    else { button.classList.add('miss'); misses++; document.querySelector('#lives').textContent = Math.max(0, 6 - misses); document.querySelector('#miss-count').textContent = misses; }
    document.querySelectorAll('#classic-gallows .part').forEach((part, index) => part.hidden = index >= misses);
    if ([...answer].every(ch => ch === ' ' || guesses.has(ch))) finish(true);
    else if (misses >= 6) finish(false);
    else { message.textContent = answer.includes(letter) ? 'Good guess. Keep going!' : 'Not that one. Try another letter.'; message.className = 'message'; }
  }
  function newGame() {
    clearInterval(timer); const list = HANGMAN_WORDS[category.value]; answer = list[Math.floor(Math.random() * list.length)].toUpperCase().replaceAll('-', ' ');
    guesses = new Set(); misses = 0; seconds = 60; ended = false;
    document.querySelector('#lives').textContent = '6'; document.querySelector('#miss-count').textContent = '0'; document.querySelector('#time').textContent = seconds;
    document.querySelectorAll('#classic-gallows .part').forEach(part => part.hidden = true);
    keyboard.querySelectorAll('button').forEach(button => { button.disabled = false; button.className = 'key'; });
    document.querySelector('#play-again').hidden = true; message.textContent = 'Pick a letter or use your keyboard.'; message.className = 'message';
    sceneLabel.textContent = 'YOUR STORY STARTS HERE'; sceneNote.textContent = 'Choose a letter to reveal the word.';
    setClip(); renderWord(); timer = setInterval(() => { seconds--; document.querySelector('#time').textContent = seconds; if (seconds <= 0) finish(false, true); }, 1000);
  }
  category.addEventListener('change', newGame);
  document.querySelector('#new-game').addEventListener('click', newGame);
  document.querySelector('#play-again').addEventListener('click', newGame);
  document.addEventListener('keydown', event => { if (/^[a-z]$/i.test(event.key)) guess(event.key.toUpperCase()); });
  const gallows = document.querySelector('#classic-gallows'); parts.forEach(part => { const el = document.createElement('i'); el.className = `part ${part}`; el.hidden = true; gallows.append(el); });
  newGame();
})();
