// 저장소를 훑어 "멤버폴더/게임폴더/index.html"을 모두 찾고, dist/에 배포용 사이트를 만듭니다.
// 실행: node scripts/build.mjs   (설치할 패키지 없음)
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const SKIP = new Set(["scripts", "dist", "node_modules"]);

const folders = (dir) =>
  readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !/^[._]/.test(d.name) && !SKIP.has(d.name))
    .map((d) => d.name);

// 게임 폴더에 이 이름으로 넣은 파일을 갤러리에 씁니다. 앞에 있는 것부터 찾습니다.
const COVER = ["cover.png", "Cover.png", "cover.jpg", "cover.jpeg", "cover.webp", "cover.gif"];
const PREVIEW = ["preview.mp4", "preview.webm"];

const escape = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// 마지막 커밋 시각. 아직 커밋하지 않은 게임은 파일 수정 시각을 씁니다.
function updatedAt(path) {
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cI", "--", path], {
      cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (out) return new Date(out).toISOString();
  } catch {}
  return statSync(join(root, path, "index.html")).mtime.toISOString();
}

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);

const games = [];
for (const member of folders(root)) {
  for (const game of folders(join(root, member))) {
    const path = `${member}/${game}`;
    const file = join(root, path, "index.html");
    if (!existsSync(file)) {
      console.warn(`건너뜀: ${path} (index.html 없음)`);
      continue;
    }
    // <title>과 설명은 이미 HTML로 이스케이프된 글이라 태그 기호만 막습니다.
    const html = readFileSync(file, "utf8");
    const clean = (s) => s.trim().replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const title = clean(html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? "") || escape(game);
    const note = clean(html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1] ?? "");
    // Windows에서도 배포할 파일의 실제 대소문자로 링크를 만듭니다.
    const files = readdirSync(join(root, path));
    const pick = (names) => names.find((name) => files.includes(name));
    games.push({ member, path, title, note, updated: updatedAt(path), cover: pick(COVER), preview: pick(PREVIEW) });
    cpSync(join(root, path), join(dist, path), { recursive: true });
  }
}
games.sort((a, b) => b.updated.localeCompare(a.updated));

// 대표 이미지가 없으면 제목으로 색을 정해 첫 글자 표지를 만듭니다.
const hue = (s) => [...s].reduce((n, c) => (n * 31 + c.codePointAt(0)) % 360, 7);

const rows = games.map((g) => {
  const url = g.path.split("/").map(encodeURIComponent).join("/") + "/";
  const v = `?v=${Date.parse(g.updated)}`;
  const cover = g.cover
    ? `<img src="${url}${g.cover}${v}" alt="" loading="lazy">`
    : `<span class="made" style="--h:${hue(g.path)}">${[...g.title][0]}</span>`;
  const video = g.preview ? `<video src="${url}${g.preview}${v}" muted loop playsinline preload="none"></video>` : "";
  return `<li data-member="${escape(g.member)}"><a href="${url}${v}" data-updated="${g.updated}">
  <span class="cover">${cover}${video}<b hidden>업데이트</b></span>
  <span class="title">${g.title}</span>
  <span class="note">${g.note}</span>
  <span class="meta">${escape(g.member.replace(/^member-/i, ""))} · <time datetime="${g.updated}">${g.updated.slice(0, 10)}</time></span>
</a></li>`;
}).join("\n");

const page = readFileSync(join(root, "scripts", "list.html"), "utf8")
  .replace("<!--COUNT-->", () => String(games.length))
  .replace("<!--GAMES-->", () => rows || "<li class=\"empty\">아직 게임이 없습니다. 폴더를 추가하고 push하세요.</li>");
writeFileSync(join(dist, "index.html"), page);
console.log(`게임 ${games.length}개 → dist/`);
