const board = document.querySelector('.board');
const blocks = [];
let snake = [{ x: 1, y: 3 }]; // head of the snake

let direction = "down";
let intervalId = null;
let timerIntervalId = null;

const highScoreElement = document.querySelector('#high-score');
const scoreElement = document.querySelector('#score');
const timeElement = document.querySelector('#time');

let highScore = localStorage.getItem("highScore") || 0;
let score = 0;
let time = `00-00`;
highScoreElement.innerText = highScore;

const startButton = document.querySelector('.btn-start');
const modal = document.querySelector('.modal');
const startGameModal = document.querySelector('.start-game');
const endGameModal = document.querySelector('.game-over');
const restartButton = document.querySelector(".btn-restart");

// get 1rem in pixels
const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
const blockWidth = 3 * rem;
const blockHeight = 3 * rem;

const cols = Math.floor(board.clientWidth / blockWidth);
const rows = Math.floor(board.clientHeight / blockHeight);

board.innerHTML = ''; // clear previous blocks

// list of fruits
const fruits = ['🍎', '🍌', '🍇', '🍉', '🍊', '🍓'];
// Possible fruit emojis (normal + power)
const fruitEmojis = ["🍎", "🍊", "🍓", "🍇", "🍉"];
let currentFruit = fruitEmojis[0];

// initialize food
let food = {
  x: Math.floor(Math.random() * rows),
  y: Math.floor(Math.random() * cols),
  emoji: fruits[Math.floor(Math.random() * fruits.length)]
};

// create blocks
for (let row = 0; row < rows; row++) {
  for (let col = 0; col < cols; col++) {
    const block = document.createElement('div');
    block.classList.add('block');
    board.appendChild(block);
    blocks[`${row}-${col}`] = block;
  }
}

function render() {
  let head = null;

  // clear visuals
  for (const key in blocks) {
    blocks[key].classList.remove('fill', 'head');
    blocks[key].innerText = '';
  }

  // draw current fruit
  blocks[`${food.x}-${food.y}`].innerText = food.emoji;

  // move head based on direction
  if (direction === 'left') head = { x: snake[0].x, y: snake[0].y - 1 };
  else if (direction === 'right') head = { x: snake[0].x, y: snake[0].y + 1 };
  else if (direction === 'down') head = { x: snake[0].x + 1, y: snake[0].y };
  else if (direction === 'up') head = { x: snake[0].x - 1, y: snake[0].y };

  // --- Wall collision ---
  if (head.x < 0 || head.x >= rows || head.y < 0 || head.y >= cols) {
    gameOver();
    
    return;

  }

  // --- Self collision ---
  if (snake.some(seg => seg.x === head.x && seg.y === head.y)) {
    gameOver();
    return;
  }

  // --- Food collision ---
  if (head.x === food.x && head.y === food.y) {
    snake.unshift(head); // grow snake

    score += 5;
    scoreElement.innerText = score;
    if (score > highScore) {
      highScore = score;
      localStorage.setItem("highScore", highScore.toString());
    }

    // 🍇 speed boost
    if (food.emoji === "🍇") {
      changeSpeed(150, 5000);
    }

    // 🍉 slow motion
    if (food.emoji === "🍉") {
      changeSpeed(500, 5000);
    }

    // spawn new fruit (10% power chance each)
    const rand = Math.random();
    if (rand < 0.1) food = randomFruit("🍇");
    else if (rand < 0.2) food = randomFruit("🍉");
    else food = randomFruit(["🍎", "🍊", "🍓"][Math.floor(Math.random() * 3)]);

  } else {
    snake.unshift(head);
    snake.pop();
  }

  // draw snake
  snake.forEach((seg, i) => {
    const block = blocks[`${seg.x}-${seg.y}`];
    if (i === 0) block.classList.add('head');
    else block.classList.add('fill');
  });

  // re-draw fruit
  blocks[`${food.x}-${food.y}`].innerText = food.emoji;
}


startButton.addEventListener('click', function() {
  modal.style.display = "none";
  intervalId = setInterval(() => render(), 300);
  timerIntervalId = setInterval(() => {
    let [min, sec] = time.split("-").map(Number);
    if (sec == 59) {
      min += 1;
      sec = 0;
    } else {
      sec += 1;
    }
    time = `${String(min).padStart(2, '0')}-${String(sec).padStart(2, '0')}`;
    timeElement.innerText = time;
  }, 1000);
});

restartButton.addEventListener('click', restartGame);
function restartGame() {
  clearInterval(intervalId);

  // reset visuals
  for (const key in blocks) {
    blocks[key].classList.remove('fill', 'head');
    blocks[key].innerText = '';
  }

  score = 0;
  time = `00-00`;
  scoreElement.innerText = score;
  timeElement.innerText = time;

  direction = "down";
  modal.style.display = "none";
  startGameModal.style.display = "none";
  endGameModal.style.display = "none";

  snake = [{ x: 1, y: 3 }];
  food = {
    x: Math.floor(Math.random() * rows),
    y: Math.floor(Math.random() * cols),
    emoji: fruits[Math.floor(Math.random() * fruits.length)]
  };

  intervalId = setInterval(() => render(), 300);

}

addEventListener('keydown', (e) => {
  if (e.key === 'ArrowUp' && direction !== 'down') direction = 'up';
  else if (e.key === 'ArrowDown' && direction !== 'up') direction = 'down';
  else if (e.key === 'ArrowLeft' && direction !== 'right') direction = 'left';
  else if (e.key === 'ArrowRight' && direction !== 'left') direction = 'right';
});

function gameOver() {
    clearInterval(intervalId);

    // Shake the board
    board.classList.add('game-over-shake');

    // Delay modal display until shake finishes (0.6s)
    setTimeout(() => {
        board.classList.remove('game-over-shake');
        modal.style.display = "flex";
        startGameModal.style.display = "none";
        endGameModal.style.display = "flex";
    }, 600); // match animation duration
}

function changeSpeed(newSpeed, duration) {
  clearInterval(intervalId);
  intervalId = setInterval(render, newSpeed);
  setTimeout(() => {
    clearInterval(intervalId);
    intervalId = setInterval(render, 300); // restore normal speed
  }, duration);
}

function randomFruit(emoji) {
  return {
    x: Math.floor(Math.random() * rows),
    y: Math.floor(Math.random() * cols),
    emoji
  };
}


