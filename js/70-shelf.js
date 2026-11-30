'use strict';
/* The class bookshelf: finished books are kept in this browser (IndexedDB) and can be read again. */
function isEmpty(c) { const d = readPixels(c); for (let i = 3; i < d.length; i += 16) if (d[i]) return false; return true; }
function packCanvas(c) { const w = c.toDataURL('image/webp', 0.86); return w.startsWith('data:image/webp') ? w : c.toDataURL('image/png'); }
async function serialize(b) {
  const col = { room: {}, inside: {}, pics: {}, cover: {} };
  if (b.col) for (const g of ['room', 'inside', 'pics', 'cover']) for (const k in b.col[g] || {}) { const c = b.col[g][k]; if (!isEmpty(c)) col[g][k] = packCanvas(c); }
  const th = renderCover(b, { scale: 0.25 });
  const meta = Object.assign({}, b); delete meta.col;
  return { id: b.id, saved: Date.now(), thumb: th.toDataURL('image/jpeg', 0.85), book: JSON.parse(JSON.stringify(meta)), col };
}
async function deserialize(rec) {
  const b = JSON.parse(JSON.stringify(rec.book)); b.col = { room: {}, inside: {}, pics: {}, cover: {} };
  for (const g of ['room', 'inside', 'pics', 'cover']) for (const k in rec.col[g] || {}) {
    const img = await loadImg(rec.col[g][k]); const w = g === 'pics' ? picArt(k).w : g === 'cover' ? PW : W0, h = g === 'pics' ? picArt(k).h : g === 'cover' ? PH : H0;
    const c = canvas(w, h); c.getContext('2d').drawImage(img, 0, 0, w, h); b.col[g][k] = c;
  }
  return b;
}
async function shelfAdd(b) { try { const rec = await serialize(b); return await DB.put(rec); } catch (e) { console.warn(e); return false; } }

async function openShelf() {
  showScreen('shelf'); const s = $('#shelf');
  s.innerHTML = `<header class="bar"><img class="logo-s" alt="Bright EngMath"><h1 class="ttl">Class Bookshelf</h1><div class="bar-r"></div></header><div class="shelfbody scroll panel-scroll"><div class="shelves"></div></div>`;
  $('.logo-s', s).src = LOGO; $('.logo-s', s).after(btn('Back', 'prev', 'back', openStart)); $('.bar-r', s).append(soundBtn(), btn('', 'full', 'sq', toggleFull), btn('', 'home', 'sq', openStart));
  const list = (await DB.all()).filter(r => r.id !== '__current').sort((a, b) => b.saved - a.saved), box = $('.shelves', s);
  if (!list.length) { box.innerHTML = '<div class="empty"><p>No books yet. Make a book, then tap <b>Add to the bookshelf</b>.</p></div>'; return; }
  for (let i = 0; i < list.length; i += 4) {
    const row = el('div', 'shelfrow'); box.appendChild(row);
    list.slice(i, i + 4).forEach(rec => {
      const t = rec.book.title || defaultTitle(rec.book), card = el('div', 'shbook', `<button type="button" class="open"><img src="${rec.thumb}" alt=""></button><b>${esc(t)}</b><small>by ${esc(rec.book.author || '___')}</small>`);
      $('.open', card).addEventListener('click', async () => { SFX.page(); const b = await deserialize(rec); readFromShelf(b); });
      const del = btn('', 'trash', 'sq tiny', () => confirmBox(`Take "${esc(t)}" off the bookshelf? It will be deleted.`, 'Delete', async () => { await DB.del(rec.id); openShelf(); })); del.setAttribute('aria-label', 'Delete book'); card.appendChild(del);
      row.appendChild(card);
    });
  }
}
function readFromShelf(b) {
  showScreen('reader'); const s = $('#reader');
  s.innerHTML = `<header class="bar"><img class="logo-s" alt="Bright EngMath"><h1 class="ttl"></h1><div class="bar-r"></div></header><div class="rbody"></div>`;
  $('.logo-s', s).src = LOGO; $('.logo-s', s).after(btn('Back', 'prev', 'back', openShelf)); $('.ttl', s).textContent = b.title || defaultTitle(b);
  $('.bar-r', s).append(btn('Read to a friend', 'people', 'green', () => friendMode(true)), btn('Print', 'print', '', () => openPrint(b)), btn('Edit this book', 'pen', '', () => { BOOK = b; M.page = 0; openMaker('read'); }), soundBtn(), btn('', 'shelf', 'sq', openShelf));
  openReader(b, $('.rbody', s));
}
