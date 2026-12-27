/* 라스트 템플: 서비스 워커. 한 번 받은 파일은 다시 받지 않고, 설치한 사람은 남은 파일도 받아 두어 인터넷 없이 할 수 있다.
   MAN 은 build_pwa.py 가 채운다(경로: 내용의 지문). 주소에 지문이 붙어 있어 바뀐 파일만 새로 받는다. */
const VER = '__VER__', MAN = __MAN__, CORE = __CORE__, NAME = 'last-temple';
const base = registration.scope, key = p => base + p + '?h=' + MAN[p];
const get = async (c, p) => { const k = key(p); if (await c.match(k)) return; const r = await fetch(k, { cache: 'no-cache' }); if (!r.ok) throw Error(p + ' ' + r.status); await c.put(k, r); };
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => Promise.all(CORE.map(p => get(c, p)))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => { const c = await caches.open(NAME), ok = new Set(Object.keys(MAN).map(key)); for (const r of await c.keys()) if (!ok.has(r.url)) await c.delete(r); await self.clients.claim(); })()));
/* 남은 파일 모두 받기: 한 번에 셋씩, 얼마나 받았는지 화면에 알린다 */
let filling = null; const tell = (n, t) => self.clients.matchAll({ type: 'window' }).then(L => L.forEach(w => w.postMessage(['fill', n, t])));
const fill = async () => { const c = await caches.open(NAME), P = Object.keys(MAN), t = P.length, q = []; for (const p of P) if (!await c.match(key(p))) q.push(p); let n = t - q.length, bad = 0; await tell(n, t); const run = async () => { while (q.length && bad < 6) { const p = q.shift(); try { await get(c, p); n++; if (n % 4 === 0 || n === t) await tell(n, t); } catch (e) { bad++; q.push(p); await new Promise(r => setTimeout(r, 1500)); } } }; await Promise.all([run(), run(), run()]); await tell(n, t); };
self.addEventListener('message', e => { if (e.data === 'fill') e.waitUntil(filling = filling || fill().finally(() => { filling = null; })); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(base)) return; const p = (u.origin + u.pathname).slice(base.length);
  /* 화면은 새 판을 먼저 찾고, 3초 안에 안 오면 받아 둔 것을 연다 */
  if (e.request.mode === 'navigate') { if (p !== '' && p !== 'index.html') return; e.respondWith((async () => { const c = await caches.open(NAME), old = await c.match(key('index.html')), net = fetch(base + 'index.html', { cache: 'no-cache' }).then(r => { if (!r.ok) throw Error(r.status); return r; }); if (!old) return net; return Promise.race([net.catch(() => old), new Promise(r => setTimeout(() => r(old), 3000))]).then(r => r.bodyUsed ? old : r); })()); return; }
  if (!MAN[p] && !u.search.startsWith('?h=')) return; const k = u.search.startsWith('?h=') ? u.href : key(p);
  e.respondWith(caches.open(NAME).then(async c => { const hit = await c.match(k); if (hit) return hit; const r = await fetch(k); if (r.ok && r.status === 200) { const w = r.clone(); e.waitUntil(c.put(k, w).catch(() => {})); } return r; }));
});
