// 좁은 길 버전. 첫 낮은 블록의 느낌을 지금 단계에 얹는다: 한 칸 길, 지붕에도 떨어뜨리기, 한 층은 걸어 오르기, 한 층씩 쿵쿵 내려앉기
// style이 'tight'일 때만 바뀐다. 숫자는 W.TIGHT에서 바꾼다
W.TIGHT = { debt:[1.35, 1.4, 1.4], usual:1.4, pause:.15, wave:.05, sink:.3, fall:9, high:[4,5], low:[2,3], first:[4,4,4], cols:[4,4,5,4], river:[4,4,4,4], rows:[4,4,4], y:[2,18], x:[2,24], x1:[5,21] };
{ const P = W.Site.prototype, KP = K.Site.prototype, wrap = (o, k, f) => { const was = o[k]; o[k] = function (...a) { return this.tight ? f.call(this, was, ...a) : was.apply(this, a); }; };
  Object.defineProperty(P, 'tight', { get() { return this.o.style === 'tight'; } });
  // 한 층 높은 곳까지는 걸어 오르고, 두 층부터 벽이다
  wrap(P, 'open', function (was, x, y) { return this.k(x, y) > 0 && this.H(x, y) <= (this.lv || 0) + 1; });
  wrap(P, 'bat', function (was, x, y) { return this.raw ? was.call(this, x, y) : this.k(x, y) && this.H(x, y) > (this.lv || 0) + 1 ? y * T.C + x : -1; });
  wrap(P, 'spot', function (was, x, y) { x = Math.floor(x); y = Math.floor(y); return this.k(x, y) ? [x, y] : null; });
  wrap(P, 'stand', function (was, b) { this.who = b; if (b.type === 'rocket') b.fz ??= Math.max(1, this.H(b.cx, b.cy)); this.lv = b.type === 'rocket' ? b.fz - 1 : this.H(b.cx, b.cy); });
  wrap(P, 'level', function (was, b) { return b.type === 'rocket' ? b.fz ?? 1 : this.H(b.x, b.y); });
  const on = (k, i) => wrap(P, k, function (was, ...a) { const l = this.lv; this.lv = this.H(a[i].cx, a[i].cy); const r = was.apply(this, a); this.lv = l; return r; }); on('flee', 0); on('knock', 0);
  // 가운데에서 바깥으로 물결치듯 한 층씩 내려앉는다
  wrap(P, 'blast', function (was, x, y, ...o) { this.from = [x, y]; was.call(this, x, y, ...o); this.from = null; });
  wrap(P, 'pull', function (was, c, i) { const h = c.h; was.call(this, c, i); if (c.h < h && this.from) { const d = Math.hypot(c.x + .5 - this.from[0], c.y + .5 - this.from[1]); for (let j = i; j < c.h; j++) c.c[j].p = Math.max(c.c[j].p, d * W.TIGHT.wave); } });
  wrap(P, 'imagine', function (was, type, x, y, dir) { const l = this.lv, k = this.open; this.lv = this.H(x, y); /* 짐작도 오르내린다 */ this.open = (a, b) => { const ok = P.open.call(this, a, b); if (ok) this.lv = this.H(a, b); return ok; }; const r = was.call(this, type, x, y, dir); delete this.open; this.lv = l; return r; });
  wrap(P, 'lay', function (was, small, river, r) { const Q = W.TIGHT, [x0, x1] = small ? Q.x1 : Q.x, [y0, y1] = Q.y, cols = small ? Q.first : L.shuffle((river ? Q.river : Q.cols).slice(), r), X = [], Y = [], at = river ? 1 + (r() * 3 | 0) : -1; let p = x0 + 1; cols.forEach((w, i) => { if (i === at) p++; X.push([p, w]); p += w + 1; }); p = y0 + 1; for (const d of small ? Q.first : Q.rows) { Y.push([p, d]); p += d + 1; } return { X, Y, x0, x1, y0, y1, at }; });
}
