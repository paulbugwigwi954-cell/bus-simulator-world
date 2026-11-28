// Cloudinary (unsigned upload): picha za skrini na viungo vya faili (mfano modeli za .glb).
// Badilisha CLOUD na PRESET hapa chini ukihitaji. Preset lazima iwe "Unsigned" kwenye Cloudinary.
window.CLD = (function () {
  const CLOUD = 'gw07hcxm', PRESET = 'game_unsigned';
  const api = 'https://api.cloudinary.com/v1_1/' + CLOUD;
  const say = t => { if (typeof window.say === 'function') window.say(t) };

  // upload(file|blob, { type: 'image'|'raw'|'video', folder, tags, name }) -> jibu la Cloudinary (secure_url n.k.)
  async function upload(file, opt) {
    opt = opt || {};
    const fd = new FormData();
    if (typeof Blob !== 'undefined' && file instanceof Blob) fd.append('file', file, opt.name || 'upload'); else fd.append('file', file);
    fd.append('upload_preset', PRESET); if (opt.folder) fd.append('folder', opt.folder); if (opt.tags) fd.append('tags', opt.tags);
    let r; try { r = await fetch(api + '/' + (opt.type || 'image') + '/upload', { method: 'POST', body: fd }) } catch (e) { throw new Error('hakuna mtandao') }
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.secure_url) return j;
    throw new Error((j.error && j.error.message) || ('HTTP ' + r.status));
  }
  // viungo vya kupakua: picha (yenye mabadiliko ya ukubwa) na faili za raw (mfano .glb kwenye data.js: glb: CLD.raw('safari/torino.glb'))
  const url = (id, t) => 'https://res.cloudinary.com/' + CLOUD + '/image/upload/' + (t || 'f_auto,q_auto') + '/' + id;
  const raw = id => 'https://res.cloudinary.com/' + CLOUD + '/raw/upload/' + id;

  // ---- picha ya skrini ya mchezo ----
  let box, timer;
  function show(link) {
    if (!box) {
      box = document.createElement('div'); box.id = 'shp';
      box.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:calc(64px + env(safe-area-inset-top,0px));z-index:6;background:rgba(10,14,20,.92);border:2px solid #f5c518;border-radius:12px;padding:10px 14px;color:#fff;font:14px system-ui,sans-serif;text-align:center;max-width:90%';
      document.body.appendChild(box);
    }
    box.innerHTML = ''; box.style.display = 'block';
    const h = document.createElement('div'); h.innerHTML = '<b style="color:#7CFC00">Picha imepakiwa ✓</b>'; box.appendChild(h);
    const btn = (t, fn) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'margin:6px 4px 0;padding:9px 12px;border:0;border-radius:8px;background:#f5c518;font-weight:700;font-size:13px'; b.onclick = fn; box.appendChild(b) };
    btn('Fungua', () => window.open(link, '_blank', 'noopener'));
    btn('Nakili kiungo', async () => { try { await navigator.clipboard.writeText(link); say('Kiungo kimenakiliwa') } catch (e) { prompt('Nakili kiungo:', link) } });
    if (navigator.share) btn('Shiriki', () => navigator.share({ title: 'Safari ya Mkoani', url: link }).catch(() => {}));
    btn('Funga', () => { box.style.display = 'none' });
    clearTimeout(timer); timer = setTimeout(() => { if (box) box.style.display = 'none' }, 20000);
  }
  async function shot(canvas) {
    if (!navigator.onLine) return say('Hakuna mtandao: picha haiwezi kupakiwa.');
    say('Inapakia picha...');
    const blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', .85));      // inaitwa papo hapo baada ya render, ili picha isiwe tupu
    if (!blob) return say('Imeshindwa kupiga picha.');
    try { const j = await upload(blob, { folder: 'safari/screens', tags: 'safari,screenshot', name: 'safari.jpg' }); show(j.secure_url) }
    catch (e) { say('Upload imeshindwa: ' + e.message) }
  }
  return { upload, url, raw, shot, cloud: CLOUD };
})();
