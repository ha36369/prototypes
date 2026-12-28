const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const keys = new Set();
addEventListener("keydown", (e) => {
  if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault(); // 페이지 스크롤 방지
  keys.add(e.code);
});
addEventListener("keyup", (e) => keys.delete(e.code));
addEventListener("blur", () => keys.clear());

const player = { x: 300, y: 220, size: 40, speed: 280 };

function update(dt) {
  const dx = keys.has("ArrowRight") - keys.has("ArrowLeft");
  const dy = keys.has("ArrowDown") - keys.has("ArrowUp");
  player.x = Math.max(0, Math.min(canvas.width - player.size, player.x + dx * player.speed * dt));
  player.y = Math.max(0, Math.min(canvas.height - player.size, player.y + dy * player.speed * dt));
}

function draw() {
  ctx.fillStyle = "#1d2b26";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#ff9d5c";
  ctx.fillRect(player.x, player.y, player.size, player.size);
}

let last = performance.now();
function loop(now) {
  const dt = Math.max(0, Math.min((now - last) / 1000, 0.05)); // 모니터 주사율과 상관없이 같은 속도
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
