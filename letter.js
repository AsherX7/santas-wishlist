// The letter is drawn once on canvas and reused for preview, envelope and PDF (so ₹ and fonts always render)
const W = 1240, H = 1754;
const SERIF = "'Cormorant', Georgia, serif", DECO = "'Cinzel Deco', Georgia, serif";

function parchment() {
  const c = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = c.getContext('2d');
  const g = x.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 1100);
  g.addColorStop(0, '#fbf4e2'); g.addColorStop(1, '#e8d5ad'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(120,85,40,${Math.random() * .08})`; x.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
  [[34, '#163d2b', 14], [58, '#a9812f', 3], [70, '#8e2026', 2]].forEach(([m, color, w]) => { x.strokeStyle = color; x.lineWidth = w; x.strokeRect(m, m, W - 2 * m, H - 2 * m); });
  for (const [px, py] of [[105, 105], [W - 105, 105], [105, H - 105], [W - 105, H - 105]]) holly(x, px, py, Math.atan2(H / 2 - py, W / 2 - px));
  return [c, x];
}
function holly(x, px, py, angle) {
  x.save(); x.translate(px, py); x.rotate(angle);
  for (const turn of [-.75, .75]) {
    x.save(); x.rotate(turn); x.fillStyle = '#1f5438'; x.beginPath(); x.moveTo(0, 0);
    x.quadraticCurveTo(25, -32, 40, -12); x.quadraticCurveTo(55, -28, 82, 0); x.quadraticCurveTo(55, 28, 40, 12); x.quadraticCurveTo(25, 32, 0, 0); x.fill(); x.restore();
  }
  x.fillStyle = '#9e1f27';
  for (const [bx, by] of [[2, -9], [2, 9], [-12, 0]]) { x.beginPath(); x.arc(bx, by, 10, 0, 7); x.fill(); }
  x.restore();
}

function letterPages() {
  const pages = []; let x, y;
  const page = () => { const [c, ctx] = parchment(); pages.push(c); x = ctx; x.textAlign = 'left'; y = 170; };
  const room = h => { if (y + h > H - 130) page(); };
  const write = (text, { size = 36, font = SERIF, color = '#2d241a', weight = 500, center = false, indent = 0, gap = 1.3 } = {}) => {
    const setFont = () => { x.font = `${weight} ${size}px ${font}`; x.fillStyle = color; x.textAlign = center ? 'center' : 'left'; };
    for (const para of String(text).split('\n')) {
      let line = '';
      const flush = () => { room(size * gap); setFont(); x.fillText(line, center ? W / 2 : 130 + indent, y + size); y += size * gap; line = ''; };
      setFont();
      for (const word of para.split(' ')) {
        const max = W - 260 - indent;
        if (line && x.measureText(line + ' ' + word).width > max) { flush(); setFont(); }
        line = line ? line + ' ' + word : word;
        while (x.measureText(line).width > max) { // very long words
          let n = line.length; while (n > 1 && x.measureText(line.slice(0, n)).width > max) n--;
          const rest = line.slice(n); line = line.slice(0, n); flush(); setFont(); line = rest;
        }
      }
      flush();
    }
  };
  page();
  write("From Santa's Workshop", { size: 54, font: DECO, weight: 700, color: '#163d2b', center: true });
  write('THE NORTH POLE · ARCTIC REGION', { size: 28, color: '#a9812f', weight: 700, center: true });
  y += 40; write('Dear Santa,', { size: 50, font: DECO, weight: 700, color: '#8e2026' });
  y += 12; write(state.message); y += 24;
  state.gifts.slice().sort((a, b) => b.priority - a.priority || b.wanted - a.wanted).forEach((g, i) => {
    room(150);
    write(`${i + 1}. ${g.name}${g.wanted ? '  ★ Most Wanted' : ''}`, { weight: 700, size: 38 });
    write(`${inr(g.price)}  ·  ${PRIORITIES[g.priority]}  ·  ${g.category}`, { size: 30, color: '#1f5438', indent: 42 });
    if (g.desc) write(g.desc, { size: 28, color: '#655441', indent: 42 });
    y += 14;
  });
  room(280);
  write(`Total wishlist value: ${inr(total())}`, { weight: 700, color: '#163d2b' });
  const score = niceScore();
  if (score != null) write(`Nice meter: ${score}% · ${verdict(score)}`, { size: 30, color: '#8e2026' });
  y += 24; write('Thank you for making Christmas magical!'); y += 20; write('With love,'); write(state.name || 'A Christmas Dreamer', { size: 46, font: DECO, weight: 700, color: '#163d2b' });
  return pages;
}

const fontsReady = () => Promise.all(['500 36px Cormorant', '700 36px Cormorant', "700 36px 'Cinzel Deco'"].map(f => document.fonts.load(f, 'A₹'))).catch(() => {});
async function previewLetter() { await fontsReady(); $('#pages').replaceChildren(...letterPages()); }

async function downloadPDF() {
  if (!window.jspdf) return toast('PDF library did not load. Keep the vendor folder next to index.html.');
  await fontsReady();
  const pdf = new jspdf.jsPDF({ unit: 'mm', format: 'a4' });
  letterPages().forEach((c, i) => { if (i) pdf.addPage(); pdf.addImage(c.toDataURL('image/jpeg', .9), 'JPEG', 0, 0, 210, 297); });
  pdf.save('santas-wishlist.pdf');
}

const summary = () => [`${state.name || 'My'}${state.name ? "'s" : ''} Christmas wishlist`, ...state.gifts.map((g, i) => `${i + 1}. ${g.name} – ${inr(g.price)} (${PRIORITIES[g.priority]}${g.wanted ? ', Most Wanted' : ''})`), `Total: ${inr(total())}`].join('\n');
async function copy(text = summary()) {
  try { await navigator.clipboard.writeText(text); }
  catch {
    const t = Object.assign(document.createElement('textarea'), { value: text });
    document.body.append(t); t.select(); const ok = document.execCommand('copy'); t.remove();
    if (!ok) return toast('Copying is blocked in this browser.');
  }
  toast('Wishlist copied to clipboard');
}
const needGifts = fn => () => state.gifts.length ? fn() : toast('Add at least one gift first.');

async function openEnvelope() {
  document.querySelectorAll('dialog[open]').forEach(d => d.close());
  await fontsReady();
  $('#sender').textContent = state.name || 'A Christmas Dreamer';
  $('#peek').src = letterPages()[0].toDataURL('image/jpeg', .7);
  $('#envDlg').showModal();
}

Object.assign(ACTIONS, {
  letter: needGifts(() => { $('#envDlg').close(); $('#name').value = state.name; $('#message').value = state.message; $('#letterDlg').showModal(); previewLetter(); }),
  envelope: needGifts(openEnvelope),
  pdf: needGifts(downloadPDF),
  copy: needGifts(() => copy()),
  share: needGifts(async () => {
    if (!navigator.share) { await copy(); return toast('Sharing is not supported here, so the list was copied instead.'); }
    try { await navigator.share({ title: "Santa's Wishlist", text: summary() }); } catch (e) { if (e.name !== 'AbortError') copy(); }
  }),
  whatsapp: needGifts(() => open('https://wa.me/?text=' + encodeURIComponent(summary()), '_blank', 'noopener')),
  email: needGifts(() => { location.href = `mailto:?subject=${encodeURIComponent('My Christmas wishlist')}&body=${encodeURIComponent(summary())}`; }),
});
let typing;
for (const id of ['name', 'message']) $('#' + id).addEventListener('input', e => {
  state[id] = e.target.value; save(); render(); clearTimeout(typing); typing = setTimeout(previewLetter, 250);
});
