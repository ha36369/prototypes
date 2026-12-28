const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const W = canvas.width, H = canvas.height;

let player, blocks, time, spawnIn, over;
function reset() {
  player = { x: W / 2 - 18, y: H - 60, size: 36 };
  blocks = [];
  time = 0;
  spawnIn = 0;
  over = false;
}
reset();

const keys = new Set();
addEventListener("keydown", (e) => {
  if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault();
  keys.add(e.code);
  if (over && e.code === "Space") reset();
});
addEventListener("keyup", (e) => keys.delete(e.code));
addEventListener("blur", () => keys.clear());

let touchX = null;
const toGame = (e) => {
  const r = canvas.getBoundingClientRect();
  return (e.clientX - r.left) * (W / r.width);
};
canvas.addEventListener("pointerdown", (e) => { if (over) reset(); else touchX = toGame(e); });
canvas.addEventListener("pointermove", (e) => { if (touchX !== null) touchX = toGame(e); });
for (const type of ["pointerup", "pointercancel"]) addEventListener(type, () => { touchX = null; });

function update(dt) {
  if (over) return;
  time += dt;

  let dir = keys.has("ArrowRight") - keys.has("ArrowLeft");
  if (touchX !== null) {
    const gap = touchX - (player.x + player.size / 2);
    dir = Math.max(-1, Math.min(1, gap / 12));
  }
  player.x = Math.max(0, Math.min(W - player.size, player.x + dir * 340 * dt));

  spawnIn -= dt;
  if (spawnIn <= 0) {
    const size = 24 + Math.random() * 36;
    blocks.push({ x: Math.random() * (W - size), y: -size, size, speed: 180 + time * 6 + Math.random() * 80 });
    spawnIn = Math.max(0.16, 0.6 - time * 0.01);
  }
  for (const b of blocks) {
    b.y += b.speed * dt;
    if (b.x < player.x + player.size && b.x + b.size > player.x &&
        b.y < player.y + player.size && b.y + b.size > player.y) over = true;
  }
  blocks = blocks.filter((b) => b.y < H);
}

function draw() {
  ctx.fillStyle = "#1d2b26";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#8fb8a3";
  for (const b of blocks) ctx.fillRect(b.x, b.y, b.size, b.size);
  ctx.fillStyle = "#ff9d5c";
  ctx.fillRect(player.x, player.y, player.size, player.size);

  ctx.fillStyle = "#fff";
  ctx.textAlign = "left";
  ctx.font = "bold 22px system-ui, sans-serif";
  ctx.fillText(time.toFixed(1) + "초", 16, 34);
  if (over) {
    ctx.fillStyle = "rgba(0,0,0,.6)";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.font = "bold 36px system-ui, sans-serif";
    ctx.fillText(time.toFixed(1) + "초 버텼습니다", W / 2, H / 2);
    ctx.font = "18px system-ui, sans-serif";
    ctx.fillText("스페이스 또는 터치로 다시 시작", W / 2, H / 2 + 40);
  }
}

let last = performance.now();
function loop(now) {
  const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
