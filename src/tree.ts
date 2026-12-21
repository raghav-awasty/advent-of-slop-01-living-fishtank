// Obituaries and the family tree of every fish the tank has known.
import { ageText, type FishRecord, type Tank } from './sim';

const fateIcon: Record<FishRecord['fate'], string> = { alive: '🐟', died: '🪦', escaped: '🏃', 'laid off': '📦' };
const NODE_W = 118;
const NODE_H = 46;
const GAP_X = 14;
const ROW_H = 92;

interface Node { r: FishRecord; x: number; y: number }

function layout(records: FishRecord[]): { nodes: Node[]; width: number; height: number } {
  const byGen = new Map<number, FishRecord[]>();
  for (const r of records) {
    const g = byGen.get(r.gen) ?? [];
    g.push(r);
    byGen.set(r.gen, g);
  }
  const gens = [...byGen.keys()].sort((a, b) => a - b);
  const placed = new Map<number, Node>();
  const nodes: Node[] = [];
  let width = 0;
  gens.forEach((gen, row) => {
    const list = byGen.get(gen)!;
    // Children sit under their parents: sort by where the parents ended up.
    const want = (r: FishRecord) => {
      const xs = r.parents.map((p) => placed.get(p)?.x).filter((x): x is number => x !== undefined);
      return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : Number.MAX_SAFE_INTEGER / 2 + r.born / 1e6;
    };
    list.sort((a, b) => want(a) - want(b) || a.born - b.born);
    let x = 20;
    for (const r of list) {
      const target = want(r);
      if (target < Number.MAX_SAFE_INTEGER / 4) x = Math.max(x, target);
      const n: Node = { r, x, y: 20 + row * ROW_H };
      placed.set(r.id, n);
      nodes.push(n);
      x += NODE_W + GAP_X;
    }
    width = Math.max(width, x + 20);
  });
  return { nodes, width, height: 20 + gens.length * ROW_H };
}

export function openRecords(tank: Tank, start: 'tree' | 'obits' = 'tree', sprites: (id: number) => HTMLImageElement | undefined): void {
  const root = document.createElement('div');
  root.className = 'away records';
  const box = document.createElement('div');
  box.className = 'away-box records-box';
  const tabs = document.createElement('div');
  tabs.className = 'tabs';
  const tTree = document.createElement('button');
  tTree.textContent = '🌳 Family tree';
  const tObit = document.createElement('button');
  tObit.textContent = '🪦 Obituaries';
  const close = document.createElement('button');
  close.className = 'x';
  close.textContent = '✕';
  close.setAttribute('aria-label', 'Close');
  tabs.append(tTree, tObit, close);
  const body = document.createElement('div');
  body.className = 'records-body';
  box.append(tabs, body);
  root.append(box);
  document.body.append(root);
  const done = () => root.remove();
  close.addEventListener('click', done);
  root.addEventListener('click', (e) => { if (e.target === root) done(); });

  const show = (which: 'tree' | 'obits') => {
    tTree.classList.toggle('on', which === 'tree');
    tObit.classList.toggle('on', which === 'obits');
    body.replaceChildren();
    if (which === 'tree') renderTree(tank, body, sprites);
    else renderObits(tank, body);
  };
  tTree.addEventListener('click', () => show('tree'));
  tObit.addEventListener('click', () => show('obits'));
  show(start);
}

function renderObits(tank: Tank, body: HTMLElement): void {
  const gone = tank.records.filter((r) => r.fate !== 'alive' && r.obit).sort((a, b) => (b.end ?? 0) - (a.end ?? 0));
  if (gone.length === 0) {
    const p = document.createElement('p');
    p.textContent = 'Nobody has left the tank yet. Give it time.';
    body.append(p);
    return;
  }
  const list = document.createElement('ol');
  list.className = 'obits';
  for (const r of gone) {
    const li = document.createElement('li');
    const h = document.createElement('h3');
    h.textContent = `${fateIcon[r.fate]} ${r.name}`;
    const when = document.createElement('time');
    when.textContent = new Date(r.end ?? tank.now).toLocaleString([], { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
    const p = document.createElement('p');
    p.textContent = r.obit ?? '';
    li.append(h, when, p);
    list.append(li);
  }
  body.append(list);
}

function renderTree(tank: Tank, body: HTMLElement, sprites: (id: number) => HTMLImageElement | undefined): void {
  const { nodes, width, height } = layout(tank.records);
  const legend = document.createElement('p');
  legend.className = 'legend';
  const alive = tank.records.filter((r) => r.fate === 'alive').length;
  const maxGen = Math.max(1, ...tank.records.map((r) => r.gen));
  legend.textContent = `${tank.records.length} fish across ${maxGen} generation${maxGen === 1 ? '' : 's'}, ${alive} still swimming. 🐟 alive · 🪦 died · 🏃 escaped · 📦 laid off. Tap a fish for its story.`;
  const scroller = document.createElement('div');
  scroller.className = 'tree-scroll';
  const canvas = document.createElement('canvas');
  const dpr = window.devicePixelRatio || 1;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  scroller.append(canvas);
  const detail = document.createElement('div');
  detail.className = 'tree-detail';
  detail.textContent = 'Tap a fish to see who they were.';
  body.append(legend, scroller, detail);

  const ctx = canvas.getContext('2d')!;
  const byId = new Map(nodes.map((n) => [n.r.id, n]));
  let selected: number | undefined;

  const draw = () => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    // Lines from parents to children.
    for (const n of nodes) {
      for (const p of n.r.parents) {
        const pn = byId.get(p);
        if (!pn) continue;
        const hot = selected !== undefined && (selected === n.r.id || selected === p);
        ctx.strokeStyle = hot ? '#b8232f' : 'rgba(15,59,45,0.35)';
        ctx.lineWidth = hot ? 2.5 : 1.2;
        ctx.beginPath();
        ctx.moveTo(pn.x + NODE_W / 2, pn.y + NODE_H);
        ctx.bezierCurveTo(pn.x + NODE_W / 2, pn.y + NODE_H + 30, n.x + NODE_W / 2, n.y - 30, n.x + NODE_W / 2, n.y);
        ctx.stroke();
      }
    }
    for (const n of nodes) {
      const r = n.r;
      ctx.globalAlpha = r.fate === 'alive' ? 1 : 0.6;
      ctx.fillStyle = selected === r.id ? '#fff3c4' : '#fff';
      ctx.strokeStyle = selected === r.id ? '#b8232f' : 'rgba(0,0,0,0.2)';
      ctx.lineWidth = selected === r.id ? 2 : 1;
      ctx.beginPath();
      ctx.roundRect(n.x, n.y, NODE_W, NODE_H, 10);
      ctx.fill();
      ctx.stroke();
      // A little portrait: their drawing, or their colours.
      const img = r.sprite !== undefined ? sprites(r.sprite) : undefined;
      if (img) {
        const k = Math.min(30 / img.naturalWidth, 26 / img.naturalHeight);
        ctx.save();
        if (r.spriteHue) ctx.filter = `hue-rotate(${Math.round(r.spriteHue)}deg)`;
        ctx.drawImage(img, n.x + 6 + (30 - img.naturalWidth * k) / 2, n.y + 10 + (26 - img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k);
        ctx.restore();
      } else {
        ctx.fillStyle = `hsl(${r.hue} 60% 50%)`;
        ctx.beginPath(); ctx.ellipse(n.x + 20, n.y + 23, 13, 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `hsl(${r.hue2} 65% 45%)`;
        ctx.beginPath(); ctx.moveTo(n.x + 8, n.y + 23); ctx.lineTo(n.x + 2, n.y + 16); ctx.lineTo(n.x + 2, n.y + 30); ctx.fill();
      }
      ctx.fillStyle = '#1c1a17';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(r.name.split(' ')[0]!, n.x + 40, n.y + 20, NODE_W - 46);
      ctx.font = '11px system-ui, sans-serif';
      ctx.fillText(`${fateIcon[r.fate]} gen ${r.gen}`, n.x + 40, n.y + 36, NODE_W - 46);
      ctx.globalAlpha = 1;
    }
  };
  draw();

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const hit = nodes.find((n) => x >= n.x && x <= n.x + NODE_W && y >= n.y && y <= n.y + NODE_H);
    selected = hit?.r.id;
    draw();
    if (!hit) { detail.textContent = 'Tap a fish to see who they were.'; return; }
    const r = hit.r;
    const parents = r.parents.map((p) => tank.records.find((o) => o.id === p)?.name ?? 'someone long forgotten');
    const kids = tank.records.filter((o) => o.parents.includes(r.id)).map((o) => o.name.split(' ')[0]);
    const live = tank.fish.find((f) => f.id === r.id);
    const lines = [
      r.origin ? `Origin: ${r.origin === 'photo' ? 'from a photo' : 'hand-drawn'}.` : parents.length ? `Child of ${parents.join(' and ')}.` : 'Founding member of the tank.',
      kids.length ? `Parent of ${kids.join(', ')}.` : 'No fry (yet).',
      live ? `Still swimming, aged ${ageText(live.age)}.${live.review ? ` Last review ${'★'.repeat(live.review.stars)}: "${live.review.text}"` : ''}` : r.obit ?? '',
    ];
    detail.replaceChildren();
    const h = document.createElement('strong');
    h.textContent = `${fateIcon[r.fate]} ${r.name}`;
    detail.append(h);
    for (const l of lines) { const p = document.createElement('p'); p.textContent = l; detail.append(p); }
  });
}
