// State, wishlist UI, budget and the Nice/Naughty meter
const $ = (s, el = document) => el.querySelector(s);
const CATEGORIES = ['Gadgets & Electronics', 'Fashion & Accessories', 'Books & Stationery', 'Toys & Games', 'Beauty & Personal Care', 'Sports & Fitness', 'Home & Lifestyle', 'Other'];
const PRIORITIES = { 3: 'Must Have', 2: 'Really Want', 1: 'Would Be Nice' };
const QUESTIONS = ['Have you helped someone this Christmas?', 'Have you been kind to your friends and family?', 'Have you shared something with someone?', 'Have you completed your responsibilities?', 'Have you done something thoughtful for someone recently?'];
const DEFAULT_MESSAGE = "I hope you're having a wonderful Christmas at the North Pole!\n\nThis year, I have prepared a little wishlist of things I would love to receive.";
const KEY = 'santasWishlist.v1';
const fresh = () => ({ name: '', message: DEFAULT_MESSAGE, budget: null, gifts: [], answers: [], rev: 0, sentRev: null });

const inr = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 }).format(n);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const total = () => state.gifts.reduce((sum, g) => sum + g.price, 0);
const niceScore = () => state.answers.filter(a => a != null).length === QUESTIONS.length ? state.answers.filter(Boolean).length * 100 / QUESTIONS.length : null;
const verdict = s => s >= 80 ? "Santa's Favourite!" : s >= 60 ? 'Definitely on the Nice List!' : s >= 40 ? 'Santa is Watching!' : 'A Little Naughty This Year!';

function load() {
  try {
    const s = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY)) };
    s.gifts = s.gifts.filter(g => g && g.name && g.price > 0 && PRIORITIES[g.priority]);
    return s;
  } catch { return fresh(); }
}
let state = load();

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
  catch { toast('Could not save: browser storage is full or blocked. Try smaller images.'); return false; }
}
function toast(text) {
  const t = $('#toast');
  (document.querySelector('dialog[open]') || document.body).append(t); // stay above open dialogs
  t.textContent = text; t.classList.add('on');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove('on'), 3200);
}
function ask(text) {
  const d = $('#confirmDlg'); $('#confirmText').textContent = text; d.returnValue = ''; d.showModal();
  return new Promise(res => d.addEventListener('close', () => res(d.returnValue === 'yes'), { once: true }));
}

function visibleGifts() {
  const q = $('#q').value.trim().toLowerCase(), cat = $('#fCat').value, pri = +$('#fPri').value, want = $('#fWant').checked;
  const by = { low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, pri: (a, b) => b.priority - a.priority || b.wanted - a.wanted, az: (a, b) => a.name.localeCompare(b.name) };
  const list = state.gifts.filter(g => g.name.toLowerCase().includes(q) && (!cat || g.category === cat) && (!pri || g.priority === pri) && (!want || g.wanted));
  return $('#sort').value ? list.sort(by[$('#sort').value]) : list.reverse();
}
const picture = g => g.image || `assets/images/gift${CATEGORIES.indexOf(g.category) % 3 + 1}.png`;
const stars = p => `<span class="pri p${p}">${'★'.repeat(p)} ${PRIORITIES[p]}</span>`;

function card(g, i) {
  return `<article class="gift p${g.priority}" data-id="${g.id}" style="--i:${Math.min(i, 8)}">
    <i class="ribbon"></i>${g.wanted ? '<span class="badge">Most Wanted</span>' : ''}
    <div class="pic ${g.image ? 'photo' : ''}"><img src="${esc(picture(g))}" alt=""></div>
    <h4>${esc(g.name)}</h4><p class="price">${inr(g.price)}</p>
    <p class="meta">${esc(g.category)}</p>${stars(g.priority)}
    ${g.desc ? `<p class="desc">${esc(g.desc)}</p>` : ''}
    <div class="actions">
      <button data-act="want" aria-pressed="${g.wanted}">${g.wanted ? '★ Wanted' : '☆ Want most'}</button>
      <button data-act="view">Details</button><button data-act="edit">Edit</button><button data-act="delete">Delete</button>
    </div></article>`;
}

function render() {
  const { gifts, budget } = state, sum = total(), top = gifts.reduce((a, b) => !a || b.price > a.price ? b : a, null);
  const sent = gifts.length && state.sentRev === state.rev;
  const done = [gifts.length, state.name, niceScore() != null, sent].filter(Boolean).length * 25;
  const status = !gifts.length ? 'Waiting for your first wish' : sent ? 'Delivered to the North Pole' : state.sentRev != null ? 'Changed since delivery, send it again' : 'Ready to send';
  $('#status').textContent = `${status} · ${done}% complete`;
  $('#count').textContent = gifts.length;
  const score = niceScore();
  $('#niceLabel').textContent = score == null ? 'Nice meter: not taken' : `${score}% · ${verdict(score)}`;
  $('#niceBar').style.width = `${score || 0}%`;

  const stat = (label, value) => `<div><span>${label}</span><strong>${value}</strong></div>`;
  $('#stats').innerHTML = stat('Total gifts', gifts.length) + stat('Most wanted', gifts.filter(g => g.wanted).length) + stat('Estimated budget', inr(sum)) + stat('Highest priced', top ? inr(top.price) : '—') + stat('Completion', done + '%');
  $('#budgetStats').innerHTML = [['Wishlist value', inr(sum)], ['Gifts', gifts.length], ['Most expensive', top ? `${esc(top.name)} · ${inr(top.price)}` : '—'], ['Average price', gifts.length ? inr(Math.round(sum / gifts.length)) : '—']]
    .map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
  const pct = budget ? Math.round(sum / budget * 100) : 0, bar = $('.progress');
  bar.firstElementChild.style.width = Math.min(pct, 100) + '%';
  bar.classList.toggle('over', pct > 100); bar.setAttribute('aria-valuenow', Math.min(pct, 100));
  $('#budgetNote').textContent = !budget ? 'Set a budget to see how much your wishes fill it.' : `${pct}% used. ` + (sum > budget ? `${inr(sum - budget)} over budget.` : `${inr(budget - sum)} left.`);

  const list = visibleGifts();
  $('#grid').innerHTML = list.map(card).join('') || `<p class="empty">${gifts.length ? 'No gifts match those filters.' : 'Your sack is empty. Add your first wish!'}</p>`;
}
const changed = () => { state.rev++; save(); render(); };

// ---- Gift form ----
const form = $('#giftForm');
CATEGORIES.forEach(c => { form.category.add(new Option(c)); $('#fCat').add(new Option(c)); });
Object.entries(PRIORITIES).reverse().forEach(([v, t]) => { form.priority.add(new Option(t, v)); $('#fPri').add(new Option(t, v)); });
let editing = null;

function openForm(gift) {
  editing = gift || null; form.reset(); $('.error', form).textContent = '';
  $('#giftTitle').textContent = gift ? 'Edit Gift' : 'Add a Gift';
  if (gift) { for (const k of ['name', 'price', 'category', 'priority', 'desc']) form.elements[k].value = gift[k]; form.wanted.checked = gift.wanted; }
  form.noimage.closest('label').hidden = !gift?.image;
  $('#giftDlg').showModal();
}
async function shrink(file) { // keeps uploads small enough for LocalStorage
  const bmp = await createImageBitmap(file), k = Math.min(1, 500 / Math.max(bmp.width, bmp.height));
  const c = Object.assign(document.createElement('canvas'), { width: bmp.width * k, height: bmp.height * k });
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); // JPEG has no transparency
  x.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', .8);
}
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (form.dataset.busy) return;
  const error = t => $('.error', form).textContent = t;
  const name = form.elements.name.value.trim(), price = Number(form.price.value);
  if (!name) return error('Please give your gift a name.');
  if (!(price >= 1 && price <= 1e7)) return error('Enter a price between ₹1 and ₹1,00,00,000.');
  if (!form.category.value || !form.priority.value) return error('Choose a category and a priority.');
  form.dataset.busy = 1;
  try {
    const file = form.file.files[0];
    const gift = { id: editing?.id || Date.now().toString(36), name, price: Math.round(price * 100) / 100, category: form.category.value, priority: +form.priority.value, desc: form.desc.value.trim(), wanted: form.wanted.checked, image: file ? await shrink(file) : form.noimage.checked ? '' : editing?.image || '' };
    const before = state.gifts.slice();
    if (editing) state.gifts[state.gifts.findIndex(g => g.id === gift.id)] = gift; else state.gifts.push(gift);
    state.rev++;
    if (!save()) { state.gifts = before; return error('Not enough browser storage for that image.'); }
    render(); $('#giftDlg').close(); toast(editing ? 'Gift updated' : 'Added to your wishlist');
  } catch { error('That image could not be read. Try a JPG or PNG.'); }
  finally { delete form.dataset.busy; }
});

// ---- Nice / Naughty ----
$('#questions').innerHTML = QUESTIONS.map((q, i) => `<fieldset><legend>${q}</legend>${['Yes', 'No'].map(a => `<label><input type="radio" name="q${i}" value="${a}"> ${a}</label>`).join('')}</fieldset>`).join('');
function showScore() {
  const yes = state.answers.filter(Boolean).length, score = niceScore(), shown = score ?? yes * 20;
  $('.gauge .fill').style.strokeDasharray = `${shown} 100`;
  $('.gauge .needle').style.transform = `rotate(${shown * 1.8}deg)`;
  $('#verdict').textContent = score == null ? 'Answer all five to hear Santa’s verdict.' : `${score}% · ${verdict(score)}`;
}
$('#questions').addEventListener('change', e => { state.answers[+e.target.name.slice(1)] = e.target.value === 'Yes'; save(); showScore(); render(); });

// ---- Actions (one delegated handler for every button) ----
const ACTIONS = {
  enter: () => go(true), home: () => go(false),
  add: () => openForm(),
  close: el => el.closest('dialog').close(),
  all: () => { $('#q').value = $('#fCat').value = $('#fPri').value = ''; $('#fWant').checked = false; render(); },
  edit: (_, g) => openForm(g),
  want: (_, g) => { g.wanted = !g.wanted; changed(); },
  view: (_, g) => { $('#viewBody').innerHTML = `<img src="${esc(picture(g))}" alt=""><h3>${esc(g.name)}</h3><p class="price">${inr(g.price)}</p><p>${esc(g.category)}</p>${stars(g.priority)}<p>${g.wanted ? 'One of your Most Wanted gifts.' : ''}</p><p class="desc">${esc(g.desc || 'No description added.')}</p>`; $('#viewDlg').showModal(); },
  delete: async (_, g) => { if (await ask(`Remove “${g.name}” from your wishlist?`)) { state.gifts = state.gifts.filter(x => x !== g); changed(); } },
  quiz: () => { QUESTIONS.forEach((_, i) => { const a = state.answers[i]; if (a != null) $(`[name=q${i}][value=${a ? 'Yes' : 'No'}]`).checked = true; }); showScore(); $('#quizDlg').showModal(); },
  reset: async () => { if (await ask('Clear your whole wishlist, letter, budget and score? This cannot be undone.')) reset(); },
};
function reset() { state = fresh(); save(); $('#budget').value = ''; document.querySelectorAll('#questions input').forEach(i => i.checked = false); ACTIONS.all(); toast('A fresh, snowy page awaits'); }
function go(inside) {
  const swap = () => { $('#landing').hidden = inside; $('#app').hidden = !inside; scrollTo(0, 0); };
  document.startViewTransition ? document.startViewTransition(swap) : swap();
}
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (el) ACTIONS[el.dataset.act]?.(el, state.gifts.find(g => g.id === el.closest('.gift')?.dataset.id));
});
['q', 'fCat', 'fPri', 'sort', 'fWant'].forEach(id => $('#' + id).addEventListener('input', render));
$('#budget').value = state.budget || '';
$('#budget').addEventListener('input', e => { const v = Number(e.target.value); state.budget = v > 0 ? v : null; save(); render(); });
render();

// ---- Ambient snow ----
const calm = matchMedia('(prefers-reduced-motion: reduce)');
(() => {
  const c = $('#snow'), x = c.getContext('2d');
  const flakes = Array.from({ length: innerWidth < 700 ? 60 : 130 }, () => [Math.random(), Math.random(), Math.random() * 2 + .6]);
  (function tick(t) {
    if (c.width !== innerWidth || c.height !== innerHeight) { c.width = innerWidth; c.height = innerHeight; }
    x.clearRect(0, 0, c.width, c.height); x.fillStyle = '#fff';
    for (const f of flakes) {
      if (!calm.matches) f[1] = (f[1] + f[2] * .0004) % 1;
      x.globalAlpha = f[2] / 3.5; x.beginPath(); x.arc(f[0] * c.width + Math.sin(t / 1400 + f[2] * 9) * 12, f[1] * c.height, f[2], 0, 7); x.fill();
    }
    requestAnimationFrame(tick);
  })(0);
})();
