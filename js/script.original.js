let firstGuess = '';
let secondGuess = '';
let count = 0;
let previousTarget = null;
const delay = 1200;
let score = 0;
let attemptsCount = 0;
let lastMatch = '';
let activeSet = null;

(function initPicker() {
  const container = document.getElementById('set-buttons');
  Object.entries(wordSets).forEach(([key, set]) => {
    if (set.cards.length === 0) return;
    const btn = document.createElement('button');
    btn.textContent = set.label;
    btn.classList.add('set-btn');
    btn.addEventListener('click', () => startGame(key));
    container.appendChild(btn);
  });
})();

function startGame(setKey) {
  activeSet = wordSets[setKey];

  firstGuess = '';
  secondGuess = '';
  count = 0;
  previousTarget = null;
  score = 0;
  attemptsCount = 0;
  lastMatch = '';
  document.body.classList.remove('success');

  document.querySelectorAll('audio.game-audio').forEach(el => el.remove());
  activeSet.cards.forEach(card => {
    const audio = document.createElement('audio');
    audio.id = card.name;
    audio.src = card.audio;
    audio.classList.add('game-audio');
    document.body.appendChild(audio);
  });

  document.getElementById('set-picker').style.display = 'none';
  document.getElementById('game').style.display = '';
  document.getElementById('bottom-section').style.display = '';

  document.getElementById('scoreboard').textContent = '0 / 0';
  document.querySelector('#gamification img').src = '';

  buildGrid();
}

function buildGrid() {
  const game = document.getElementById('game');
  game.innerHTML = '';

  const grid = document.createElement('section');
  grid.setAttribute('class', 'grid');
  game.appendChild(grid);

  const gameGrid = activeSet.cards
    .map(card => ({ ...card, type: 'image' }))
    .concat(activeSet.cards.map(card => ({ ...card, type: 'text' })))
    .sort(() => 0.5 - Math.random());

  gameGrid.forEach(({ name, displayName, img, type }) => {
    const card = document.createElement('div');
    card.classList.add('card');
    card.dataset.name = name;

    const front = document.createElement('div');
    front.classList.add('front');

    const back = document.createElement('div');
    back.classList.add('back');
    if (type === 'text') back.textContent = displayName;
    else back.style.backgroundImage = `url(${img})`;

    grid.appendChild(card);
    card.appendChild(front);
    card.appendChild(back);
  });

  grid.addEventListener('click', handleClick);
}

const updateScoreBoard = () => {
  if (score === activeSet.cards.length) document.body.classList.add('success');
  document.getElementById('scoreboard').textContent = `${score} / ${attemptsCount}`;

  const image = document.querySelector('#gamification img');
  if (image && lastMatch) {
    image.src = `img/${lastMatch}_paired.webp`;
  }
};

const match = () => {
  score++;
  document.getElementById('scoreboard').textContent = score;
  const selected = document.querySelectorAll('.selected');
  lastMatch = selected[0].dataset.name;
  selected.forEach(card => card.classList.add('match'));
};

const resetGuesses = () => {
  firstGuess = '';
  secondGuess = '';
  count = 0;
  previousTarget = null;
  attemptsCount++;
  updateScoreBoard();
  document.querySelectorAll('.selected').forEach(card => card.classList.remove('selected'));
};

function handleClick(event) {
  const clicked = event.target;

  if (
    clicked.nodeName === 'SECTION' ||
    clicked === previousTarget ||
    clicked.parentNode.classList.contains('selected') ||
    clicked.parentNode.classList.contains('match')
  ) return;

  if (count < 2) {
    count++;
    if (count === 1) {
      firstGuess = clicked.parentNode.dataset.name;
      document.getElementById(firstGuess)?.play();
      clicked.parentNode.classList.add('selected');
    } else {
      secondGuess = clicked.parentNode.dataset.name;
      document.getElementById(secondGuess)?.play();
      clicked.parentNode.classList.add('selected');
    }

    if (firstGuess && secondGuess) {
      if (firstGuess === secondGuess) setTimeout(match, delay);
      setTimeout(resetGuesses, delay);
    }
    previousTarget = clicked;
  }
}
