const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('high-score');
const restartBtn = document.getElementById('restartBtn');

const grid = 20;
let snake, food, dx, dy, score, gameLoop;
let highScore = Number(localStorage.getItem('snake_high_score')) || 0;
highScoreEl.textContent = highScore;

function init() {
  snake = [{ x: 200, y: 200 }, { x: 180, y: 200 }, { x: 160, y: 200 }];
  dx = grid;
  dy = 0;
  score = 0;
  scoreEl.textContent = score;
  spawnFood();
  if (gameLoop) clearInterval(gameLoop);
  gameLoop = setInterval(update, 110);
}

function spawnFood() {
  food = {
    x: Math.floor(Math.random() * (canvas.width / grid)) * grid,
    y: Math.floor(Math.random() * (canvas.height / grid)) * grid
  };
}

function update() {
  const head = { x: snake[0].x + dx, y: snake[0].y + dy };

  if (
    head.x < 0 || head.x >= canvas.width ||
    head.y < 0 || head.y >= canvas.height ||
    snake.some(seg => seg.x === head.x && seg.y === head.y)
  ) {
    clearInterval(gameLoop);
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#00e5ff';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ИГРА ОКОНЧЕНА', canvas.width / 2, canvas.height / 2);
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = score;
    if (score > highScore) {
      highScore = score;
      localStorage.setItem('snake_high_score', highScore);
      highScoreEl.textContent = highScore;
    }
    spawnFood();
  } else {
    snake.pop();
  }

  draw();
}

function draw() {
  ctx.fillStyle = '#05080c';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#111924';
  for (let i = 0; i < canvas.width; i += grid) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(canvas.width, i); ctx.stroke();
  }

  ctx.fillStyle = '#ff007f';
  ctx.shadowColor = '#ff007f';
  ctx.shadowBlur = 12;
  ctx.fillRect(food.x + 2, food.y + 2, grid - 4, grid - 4);

  snake.forEach((seg, index) => {
    ctx.fillStyle = index === 0 ? '#ffffff' : '#00e5ff';
    ctx.shadowColor = '#00e5ff';
    ctx.shadowBlur = index === 0 ? 15 : 8;
    ctx.fillRect(seg.x + 1, seg.y + 1, grid - 2, grid - 2);
  });
  ctx.shadowBlur = 0;
}

document.addEventListener('keydown', e => {
  const key = e.key.toLowerCase();
  if ((key === 'arrowup' || key === 'w') && dy === 0) { dx = 0; dy = -grid; }
  if ((key === 'arrowdown' || key === 's') && dy === 0) { dx = 0; dy = grid; }
  if ((key === 'arrowleft' || key === 'a') && dx === 0) { dx = -grid; dy = 0; }
  if ((key === 'arrowright' || key === 'd') && dx === 0) { dx = grid; dy = 0; }
});

restartBtn.addEventListener('click', init);
init();
