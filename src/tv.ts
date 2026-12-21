// The TV plays real, openly licensed footage. One video element feeds both the tank's TV and the "watch" view.
import { shows, type Show } from './sim';

const video = document.createElement('video');
video.muted = true;
video.loop = true;
video.playsInline = true;
video.preload = 'auto';
video.crossOrigin = 'anonymous';
video.setAttribute('playsinline', '');
video.setAttribute('aria-label', 'What the fish are watching');
video.className = 'tv-src';
// Kept in the page (invisibly) so every browser keeps decoding frames for the canvas.
document.body.append(video);

let current = -1;
let on = false;

export function tvVideo(): HTMLVideoElement { return video; }

export function tune(channel: number, tvOn: boolean): void {
  if (channel !== current) {
    current = channel;
    const show = shows[channel];
    if (!show) return;
    // Streamed straight from Wikimedia Commons: VP9 WebM where it plays, H.264 for Safari.
    const [hash1, hash2, name] = show.clip.path.split('/') as [string, string, string];
    const file = encodeURIComponent(name.replace(/ /g, '_'));
    const base = `https://upload.wikimedia.org/wikipedia/commons/transcoded/${hash1}/${hash2}/${file}/${file}`;
    video.replaceChildren();
    for (const [src, type] of [[`${base}.${show.clip.webm}.vp9.webm`, 'video/webm'], [`${base}.360p.mpeg4.mov`, 'video/mp4']] as const) {
      const el = document.createElement('source');
      el.src = src;
      el.type = type;
      video.append(el);
    }
    video.load();
  }
  if (tvOn !== on || (tvOn && video.paused)) {
    on = tvOn;
    if (tvOn) void video.play().catch(() => { /* autoplay may wait for the first tap */ });
    else video.pause();
  }
}

/** True once the current clip has a frame to draw. */
export function tvReady(): boolean { return video.readyState >= 2 && video.videoWidth > 0; }

export function creditText(show: Show): string {
  return `${show.clip.caption}. Video: ${show.clip.author}, ${show.clip.license}, via Wikimedia Commons.`;
}

/** A bigger view of the TV, with the clip's credit. */
export function openWatch(show: Show, onClose: () => void, onOpen: () => void = () => {}): void {
  onOpen();
  const root = document.createElement('div');
  root.className = 'away watch';
  const box = document.createElement('div');
  box.className = 'away-box watch-box';
  const h = document.createElement('h2');
  h.textContent = `📺 ${show.title}`;
  const sub = document.createElement('p');
  sub.className = 'teaches';
  sub.textContent = `Fish who watch this learn ${show.teaches}.`;
  const holder = document.createElement('div');
  holder.className = 'screen';
  holder.append(video);
  const credit = document.createElement('p');
  credit.className = 'credit';
  const cap = document.createElement('span');
  cap.textContent = `${show.clip.caption}. Video: ${show.clip.author}, `;
  const lic = document.createElement('a');
  lic.href = show.clip.licenseUrl;
  lic.target = '_blank';
  lic.rel = 'noopener';
  lic.textContent = show.clip.license;
  const src = document.createElement('a');
  src.href = show.clip.page;
  src.target = '_blank';
  src.rel = 'noopener';
  src.textContent = 'Wikimedia Commons';
  credit.append(cap, lic, document.createTextNode(', via '), src, document.createTextNode('.'));
  const close = document.createElement('button');
  close.textContent = 'Back to the tank';
  const done = () => { root.remove(); document.body.append(video); void video.play().catch(() => {}); onClose(); };
  close.addEventListener('click', done);
  root.addEventListener('click', (e) => { if (e.target === root) done(); });
  box.append(h, sub, holder, credit, close);
  root.append(box);
  document.body.append(root);
  void video.play().catch(() => {});
}
