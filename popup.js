const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const goalsEl = document.getElementById('goals');
const savesEl = document.getElementById('saves');
const streakEl = document.getElementById('streak');
const msgEl = document.getElementById('message');
const resetBtn = document.getElementById('resetBtn');

let goals = 0;
let saves = 0;
let streak = 0;

// 球門範圍
const goalBox = { x: 40, y: 25, w: 240, h: 90 };

// 足球狀態
const ballStart = { x: 160, y: 205, r: 10 };
let ball = { ...ballStart, targetX: 160, targetY: 205, flying: false, progress: 0 };

// 守門員狀態
const keeperStart = { x: 160, y: 92 };
let keeper = {
  x: keeperStart.x,
  y: keeperStart.y,
  w: 36,
  h: 44,
  targetX: keeperStart.x,
  diving: false
};

// 準星位置
let aim = { x: 160, y: 70 };

function drawField() {
  // 草皮條紋
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2d6a4f' : '#265c44';
    ctx.fillRect(0, i * 40, canvas.width, 40);
  }

  // 禁區白線
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 115, 284, 110);

  // 十二碼點
  ctx.beginPath();
  ctx.arc(ballStart.x, ballStart.y, 3, 0, Math.PI * 2);
  ctx.fillStyle = '#fff';
  ctx.fill();

  // 球網底色與網格
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillRect(goalBox.x, goalBox.y, goalBox.w, goalBox.h);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 1;
  for (let x = goalBox.x; x <= goalBox.x + goalBox.w; x += 20) {
    ctx.beginPath();
    ctx.moveTo(x, goalBox.y);
    ctx.lineTo(x, goalBox.y + goalBox.h);
    ctx.stroke();
  }
  for (let y = goalBox.y; y <= goalBox.y + goalBox.h; y += 18) {
    ctx.beginPath();
    ctx.moveTo(goalBox.x, y);
    ctx.lineTo(goalBox.x + goalBox.w, y);
    ctx.stroke();
  }

  // 球門框
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(goalBox.x, goalBox.y + goalBox.h);
  ctx.lineTo(goalBox.x, goalBox.y);
  ctx.lineTo(goalBox.x + goalBox.w, goalBox.y);
  ctx.lineTo(goalBox.x + goalBox.w, goalBox.y + goalBox.h);
  ctx.stroke();
}

function drawKeeper() {
  const kx = keeper.x;
  const ky = keeper.y;

  // 身體（球衣）
  ctx.fillStyle = '#ff9f1c';
  ctx.fillRect(kx - 14, ky - 16, 28, 30);

  // 手臂（撲救展開）
  ctx.fillStyle = '#ffbf69';
  ctx.fillRect(kx - 26, ky - 14, 12, 8);
  ctx.fillRect(kx + 14, ky - 14, 12, 8);

  // 手套
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(kx - 27, ky - 10, 5, 0, Math.PI * 2);
  ctx.arc(kx + 27, ky - 10, 5, 0, Math.PI * 2);
  ctx.fill();

  // 頭
  ctx.fillStyle = '#f1c27d';
  ctx.beginPath();
  ctx.arc(kx, ky - 24, 9, 0, Math.PI * 2);
  ctx.fill();

  // 褲子
  ctx.fillStyle = '#222';
  ctx.fillRect(kx - 12, ky + 14, 24, 10);
}

function drawBall() {
  ctx.save();
  ctx.translate(ball.x, ball.y);

  // 影子
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, ball.r, ball.r * 0.9, ball.r * 0.35, 0, 0, Math.PI * 2);
  ctx.fill();

  // 球體
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(0, 0, ball.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#111';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // 簡易五角形花紋
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(0, 0, ball.r * 0.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawAim() {
  if (ball.flying) return;
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(aim.x, aim.y, 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(aim.x - 14, aim.y);
  ctx.lineTo(aim.x + 14, aim.y);
  ctx.moveTo(aim.x, aim.y - 14);
  ctx.lineTo(aim.x, aim.y + 14);
  ctx.stroke();
}

function updateScoreboard() {
  goalsEl.textContent = goals;
  savesEl.textContent = saves;
  streakEl.textContent = streak;
}

function shoot(targetX, targetY) {
  if (ball.flying) return;

  ball.flying = true;
  ball.progress = 0;
  ball.targetX = Math.max(15, Math.min(canvas.width - 15, targetX));
  ball.targetY = Math.max(15, Math.min(goalBox.y + goalBox.h + 10, targetY));

  // 守門員隨機往左、中、右撲救
  const diveSpots = [goalBox.x + 36, 160, goalBox.x + goalBox.w - 36];
  keeper.targetX = diveSpots[Math.floor(Math.random() * diveSpots.length)];
  keeper.diving = true;
  msgEl.textContent = '射門！';
}

function resetRound() {
  ball = { ...ballStart, targetX: ballStart.x, targetY: ballStart.y, flying: false, progress: 0 };
  keeper.x = keeperStart.x;
  keeper.diving = false;
}

function checkResult() {
  const inGoal =
    ball.targetX > goalBox.x + 4 &&
    ball.targetX < goalBox.x + goalBox.w - 4 &&
    ball.targetY > goalBox.y + 4 &&
    ball.targetY < goalBox.y + goalBox.h;

  const savedByKeeper =
    Math.abs(ball.targetX - keeper.x) < 32 &&
    ball.targetY > goalBox.y + 20 &&
    ball.targetY < goalBox.y + goalBox.h + 10;

  if (!inGoal) {
    saves++;
    streak = 0;
    msgEl.textContent = '踢偏了！再試一次！';
  } else if (savedByKeeper) {
    saves++;
    streak = 0;
    msgEl.textContent = '被守門員撲出了！';
  } else {
    goals++;
    streak++;
    msgEl.textContent = streak >= 3 ? `GOAL!! 🔥 ${streak} 連勝！` : 'GOAL!! 漂亮進球！';
  }

  updateScoreboard();
  setTimeout(resetRound, 900);
}

function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (ball.flying) {
    ball.progress += 0.06;
    if (ball.progress >= 1) {
      ball.progress = 1;
      ball.flying = false;
      ball.x = ball.targetX;
      ball.y = ball.targetY;
      ball.r = 7;
      keeper.x = keeper.targetX;
      checkResult();
    } else {
      ball.x = ballStart.x + (ball.targetX - ballStart.x) * ball.progress;
      ball.y = ballStart.y + (ball.targetY - ballStart.y) * ball.progress;
      ball.r = 10 - ball.progress * 3;
      keeper.x += (keeper.targetX - keeper.x) * 0.14;
    }
  }

  drawField();
  drawKeeper();
  drawBall();
  drawAim();

  requestAnimationFrame(gameLoop);
}

canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  aim.x = e.clientX - rect.left;
  aim.y = e.clientY - rect.top;
});

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  shoot(e.clientX - rect.left, e.clientY - rect.top);
});

resetBtn.addEventListener('click', () => {
  goals = 0;
  saves = 0;
  streak = 0;
  updateScoreboard();
  resetRound();
  msgEl.textContent = '已重置！點擊球門任意位置射門！';
});

gameLoop();