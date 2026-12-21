// "Add a fish": draw one, or take a photo of one, and it joins the tank.

export interface NewFish { dataUrl: string; name: string; origin: 'drawing' | 'photo'; aspect: number }

const PAD_W = 600;
const PAD_H = 360;
const colours = ['#f28c28', '#e63946', '#ffd23f', '#3a86ff', '#2ec4b6', '#8338ec', '#ff70a6', '#1c1a17', '#ffffff'];

export function openAddFish(onAdd: (f: NewFish) => boolean): void {
  const root = document.createElement('div');
  root.className = 'away addfish';
  root.innerHTML = `
    <div class="away-box addfish-box" role="dialog" aria-label="Add a fish">
      <div class="tabs">
        <button data-tab="draw" class="on">✏️ Draw a fish</button>
        <button data-tab="photo">📷 Take a photo</button>
        <button class="x" data-act="close" aria-label="Close">✕</button>
      </div>
      <p class="help" data-for="draw">Draw a fish <strong>facing right</strong>. It will swim, eat and have kids that look like it.</p>
      <div class="help" data-for="photo" hidden>
        <p>Photograph a fish (a toy, a drawing on paper, a real one) against a plain background, then clean up the cut-out.</p>
        <div class="row">
          <label class="file">📷 Take or choose a photo<input type="file" accept="image/*" capture="environment" /></label>
          <label class="tol">Background cut <input type="range" min="0" max="120" value="45" /></label>
          <button data-act="flip">↔️ Flip</button>
        </div>
      </div>
      <div class="pad"><canvas width="${PAD_W}" height="${PAD_H}"></canvas></div>
      <div class="row tools2">
        <span class="swatches"></span>
        <input type="color" value="#f28c28" aria-label="Pick a colour" />
        <label>Size <input class="size" type="range" min="2" max="40" value="10" /></label>
        <button data-act="eraser">🩹 Eraser</button>
        <button data-act="undo">↩️ Undo</button>
        <button data-act="clear">🗑️ Clear</button>
      </div>
      <div class="row">
        <input class="name" maxlength="40" placeholder="Name (optional)" />
        <button class="go" data-act="add">Add to the tank</button>
      </div>
      <p class="msg" role="status"></p>
    </div>`;
  document.body.append(root);

  const $ = <T extends Element>(sel: string) => root.querySelector<T>(sel)!;
  const pad = $<HTMLCanvasElement>('.pad canvas');
  const ctx = pad.getContext('2d', { willReadFrequently: true })!;
  const msg = $<HTMLParagraphElement>('.msg');
  const picker = $<HTMLInputElement>('input[type=color]');
  const size = $<HTMLInputElement>('.size');
  const tol = $<HTMLInputElement>('.tol input');
  let colour = colours[0]!;
  let erasing = false;
  let tab: 'draw' | 'photo' = 'draw';
  let photo: HTMLImageElement | undefined;
  let flipped = false;
  const history: ImageData[] = [];

  for (const c of colours) {
    const b = document.createElement('button');
    b.className = 'swatch';
    b.style.background = c;
    b.setAttribute('aria-label', `Colour ${c}`);
    b.addEventListener('click', () => { colour = c; picker.value = c; setEraser(false); });
    $('.swatches').append(b);
  }
  picker.addEventListener('input', () => { colour = picker.value; setEraser(false); });

  function setEraser(on: boolean): void {
    erasing = on;
    $('[data-act=eraser]').classList.toggle('on', on);
  }
  function remember(): void {
    history.push(ctx.getImageData(0, 0, PAD_W, PAD_H));
    if (history.length > 30) history.shift();
  }
  function close(): void { root.remove(); }

  // Drawing.
  let last: { x: number; y: number } | undefined;
  const at = (e: PointerEvent) => {
    const r = pad.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * PAD_W, y: ((e.clientY - r.top) / r.height) * PAD_H };
  };
  pad.addEventListener('pointerdown', (e) => {
    pad.setPointerCapture(e.pointerId);
    remember();
    last = at(e);
    stroke(last, last);
  });
  pad.addEventListener('pointermove', (e) => {
    if (!last) return;
    const p = at(e);
    stroke(last, p);
    last = p;
  });
  const end = () => { last = undefined; };
  pad.addEventListener('pointerup', end);
  pad.addEventListener('pointercancel', end);
  function stroke(a: { x: number; y: number }, b: { x: number; y: number }): void {
    ctx.globalCompositeOperation = erasing ? 'destination-out' : 'source-over';
    ctx.strokeStyle = colour;
    ctx.lineWidth = Number(size.value) * (erasing ? 1.6 : 1);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x + 0.01, b.y);
    ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
  }

  // Photos: fit into the pad, then cut away the background colour seen around the edges.
  function placePhoto(): void {
    if (!photo) return;
    remember();
    ctx.clearRect(0, 0, PAD_W, PAD_H);
    const s = Math.min(PAD_W / photo.naturalWidth, PAD_H / photo.naturalHeight) * 0.95;
    const w = photo.naturalWidth * s;
    const h = photo.naturalHeight * s;
    ctx.save();
    if (flipped) { ctx.translate(PAD_W, 0); ctx.scale(-1, 1); }
    ctx.drawImage(photo, (PAD_W - w) / 2, (PAD_H - h) / 2, w, h);
    ctx.restore();
    removeBackground(ctx, Number(tol.value), { x: (PAD_W - w) / 2, y: (PAD_H - h) / 2, w, h });
  }
  $<HTMLInputElement>('input[type=file]').addEventListener('change', (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { photo = img; flipped = false; placePhoto(); msg.textContent = 'Use the eraser to clean up anything that is not fish.'; };
    img.onerror = () => { msg.textContent = 'That picture could not be opened. Try a JPEG or PNG.'; };
    img.src = url;
  });
  tol.addEventListener('change', placePhoto);

  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) { if (e.target === root) close(); return; }
    if (b.dataset.tab) {
      tab = b.dataset.tab as 'draw' | 'photo';
      root.querySelectorAll('[data-tab]').forEach((t) => t.classList.toggle('on', t === b));
      root.querySelectorAll<HTMLElement>('[data-for]').forEach((h) => { h.hidden = h.dataset.for !== tab; });
      msg.textContent = '';
      return;
    }
    switch (b.dataset.act) {
      case 'close': close(); break;
      case 'eraser': setEraser(!erasing); break;
      case 'undo': { const h = history.pop(); if (h) ctx.putImageData(h, 0, 0); break; }
      case 'clear': remember(); ctx.clearRect(0, 0, PAD_W, PAD_H); break;
      case 'flip': flipped = !flipped; placePhoto(); break;
      case 'add': {
        const cut = crop(pad);
        if (!cut) { msg.textContent = 'The fish is empty. Draw something first.'; return; }
        const ok = onAdd({ dataUrl: cut.dataUrl, aspect: cut.aspect, name: $<HTMLInputElement>('.name').value, origin: photo && tab === 'photo' ? 'photo' : 'drawing' });
        if (ok) close();
        else msg.textContent = 'The tank is full, or your browser has no room left to save it. Try again after some fish move on.';
        break;
      }
    }
  });
}

/** Clear pixels connected to the edges of the photo that are close to the edge colour. */
function removeBackground(ctx: CanvasRenderingContext2D, tolerance: number, box: { x: number; y: number; w: number; h: number }): void {
  const x0 = Math.max(0, Math.floor(box.x));
  const y0 = Math.max(0, Math.floor(box.y));
  const w = Math.min(PAD_W - x0, Math.ceil(box.w));
  const h = Math.min(PAD_H - y0, Math.ceil(box.h));
  if (w < 3 || h < 3 || tolerance <= 0) return;
  const img = ctx.getImageData(x0, y0, w, h);
  const d = img.data;
  // The background colour: the median of the border pixels, per channel.
  const border: number[][] = [[], [], []];
  const addBorder = (x: number, y: number) => { const i = (y * w + x) * 4; for (let c = 0; c < 3; c++) border[c]!.push(d[i + c]!); };
  for (let x = 0; x < w; x += 2) { addBorder(x, 0); addBorder(x, h - 1); }
  for (let y = 0; y < h; y += 2) { addBorder(0, y); addBorder(w - 1, y); }
  const bg = border.map((ch) => { ch.sort((a, b) => a - b); return ch[Math.floor(ch.length / 2)] ?? 0; });
  const dist = (i: number) => Math.hypot(d[i]! - bg[0]!, d[i + 1]! - bg[1]!, d[i + 2]! - bg[2]!);
  const seen = new Uint8Array(w * h);
  const stack: number[] = [];
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
  while (stack.length) {
    const p = stack.pop()!;
    if (seen[p]) continue;
    seen[p] = 1;
    const i = p * 4;
    const dd = dist(i);
    if (dd > tolerance * 1.35) continue;
    // Soft edge between tolerance and 1.35 × tolerance.
    d[i + 3] = dd <= tolerance ? 0 : Math.round(d[i + 3]! * (dd - tolerance) / (tolerance * 0.35));
    if (dd > tolerance) continue;
    const x = p % w;
    if (x > 0) stack.push(p - 1);
    if (x < w - 1) stack.push(p + 1);
    if (p >= w) stack.push(p - w);
    if (p < w * (h - 1)) stack.push(p + w);
  }
  ctx.putImageData(img, x0, y0);
}

/** Crop the pad to what was drawn and shrink it, for a small save. */
function crop(pad: HTMLCanvasElement): { dataUrl: string; aspect: number } | null {
  const ctx = pad.getContext('2d')!;
  const { data } = ctx.getImageData(0, 0, PAD_W, PAD_H);
  let minX = PAD_W, minY = PAD_H, maxX = -1, maxY = -1;
  for (let y = 0; y < PAD_H; y++) {
    for (let x = 0; x < PAD_W; x++) {
      if (data[(y * PAD_W + x) * 4 + 3]! > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0 || maxX - minX < 8 || maxY - minY < 4) return null;
  const w = maxX - minX + 1;
  const h = maxY - minY + 1;
  const s = Math.min(1, 200 / w, 140 / h);
  const out = document.createElement('canvas');
  out.width = Math.max(1, Math.round(w * s));
  out.height = Math.max(1, Math.round(h * s));
  out.getContext('2d')!.drawImage(pad, minX, minY, w, h, 0, 0, out.width, out.height);
  return { dataUrl: out.toDataURL('image/png'), aspect: w / h };
}
