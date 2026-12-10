'use strict';
/* Icyongereza: a self-contained daily English course for a Kinyarwanda speaker.
   No server and no accounts: progress is kept in localStorage on her phone. */

// ===================== helpers =====================
const $ = (s, r = document) => r.querySelector(s);
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const k in (attrs || {})) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k === 'value') el.value = v;
    else if (k === 'disabled' || k === 'hidden' || k === 'checked') el[k] = !!v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) if (c != null && c !== false && c !== '' && c !== 0) el.append(c.nodeType ? c : document.createTextNode(c));
  return el;
}
const keep = k => k != null && k !== false && k !== '' && k !== 0;
const add = (el, ...kids) => el.append(...kids.flat(Infinity).filter(keep));
const two = (rw, en) => [rw, ' ', h('small', {}, en)];
const pad = n => String(n).padStart(2, '0');
const dstr = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => dstr(new Date());
const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return dstr(d); };
const clean = s => s.replace(/\s*\/\s*/g, ', ').replace(/\.\.\./g, ' ');
const isFrame = s => /\.\.\.|\//.test(s);
const words = s => s.trim().split(/\s+/);
function rng(seed) { // small seeded random generator, so a half-finished block can be resumed exactly
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const shuffle = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function chunk(a, n) { const out = []; for (let i = 0; i < a.length; i += n) out.push(a.slice(i, i + n)); if (out.length > 1 && out[out.length - 1].length < 2) out[out.length - 2].push(...out.pop()); return out; }
const RM = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const raw = html => { const t = document.createElement('span'); t.innerHTML = html; return t.firstChild; };
const SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.2v5.6h3.8L13 19V5L7.8 9.2H4z" fill="currentColor"/><path d="M16.2 8.6a4.8 4.8 0 0 1 0 6.8M18.8 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
function stagger(root) { // children slide up one after another
  if (RM()) return;
  [...root.children].forEach((c, i) => { c.style.setProperty('--i', Math.min(i, 10)); c.classList.remove('rise'); void c.offsetWidth; c.classList.add('rise'); });
}
function replay(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
const CONF = ['#12895c', '#1a95d1', '#fbc531', '#ff5d8f', '#7b61ff', '#ff8a2a'];
function burst(x, y, n = 14, power = 1) { // a little explosion of coloured paper
  if (RM() || !document.body.animate) return;
  for (let k = 0; k < n; k++) {
    const p = h('i', { class: 'conf' }); p.style.background = CONF[k % CONF.length];
    if (k % 3 === 0) p.style.borderRadius = '50%';
    document.body.append(p);
    const a = Math.random() * Math.PI * 2, v = (50 + Math.random() * 130) * power, dx = Math.cos(a) * v, dy = Math.sin(a) * v - 90 * power, rot = Math.random() * 900 - 450;
    p.animate([{ transform: `translate(${x}px,${y}px) rotate(0deg)`, opacity: 1 }, { transform: `translate(${x + dx}px,${y + dy + 260 * power}px) rotate(${rot}deg)`, opacity: 0 }],
      { duration: 1000 + Math.random() * 800, easing: 'cubic-bezier(.15,.7,.4,1)' }).onfinish = () => p.remove();
  }
}
function confetti() { for (let k = 0; k < 5; k++) setTimeout(() => burst(innerWidth * (0.12 + 0.19 * k), innerHeight * 0.28, 18, 1.4), k * 110); }
function burstAt(el, n, power) { if (!el) return; const r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, n, power); }
function countUp(el) { // numbers roll up from zero
  const m = /^(\D*)(\d+)(.*)$/.exec(el.textContent);
  if (!m || RM() || +m[2] < 2) return;
  const to = +m[2], t0 = performance.now(), dur = 900;
  const f = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = m[1] + Math.round(to * e) + m[3]; if (k < 1) requestAnimationFrame(f); };
  el.textContent = m[1] + '0' + m[3]; requestAnimationFrame(f);
}
function ring(frac, big, sub, cls = '') { // round progress meter
  const C = 251.33, el = h('div', { class: 'ring ' + cls });
  el.append(raw(`<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="tr" cx="50" cy="50" r="40"/><circle class="fg" cx="50" cy="50" r="40" stroke-dasharray="${C}" stroke-dashoffset="${C}"/></svg>`));
  add(el, h('div', { class: 'num' }, big, sub && h('small', {}, sub)));
  const fg = el.querySelector('.fg'); frac = Math.max(0, Math.min(1, frac || 0));
  if (!frac) fg.style.opacity = 0;
  requestAnimationFrame(() => requestAnimationFrame(() => { fg.style.strokeDashoffset = C * (1 - frac); }));
  return el;
}
function bar(frac) { const i = h('i'); requestAnimationFrame(() => requestAnimationFrame(() => { i.style.width = Math.round(Math.max(0, Math.min(1, frac)) * 100) + '%'; })); return h('div', { class: 'pbar' }, i); }
const badge = (emoji, soft) => h('div', { class: 'badge' + (soft ? ' soft' : '') }, h('div', { class: 'rays' }), h('div', { class: 'medal' }, emoji));
function toast(msg, ms = 3500) {
  const t = h('div', { class: 'toast', role: 'status', onclick: () => t.remove() }, msg);
  document.body.append(t); setTimeout(() => t.remove(), ms);
}

// ===================== state =====================
const LS = 'icyongereza-v1';
const DEF_SET = { voice: '', rate: 1, autoplay: true, sfx: true, size: 'm', theme: 'auto', bank: false };
const blank = () => ({ blocks: {}, done: {}, cards: {}, mistakes: {}, tests: {}, minutes: {}, dates: {}, gates: {}, journal: {},
  frozen: {}, freezes: 0, quiet: {}, resume: null, cur: null, onboarded: false, settings: Object.assign({}, DEF_SET) });
function loadState(raw) { const s = Object.assign(blank(), raw || {}); s.settings = Object.assign({}, DEF_SET, s.settings || {}); return s; }
let S;
try { S = loadState(JSON.parse(localStorage.getItem(LS))); } catch (e) { S = blank(); }
if (!S.onboarded && Object.keys(S.done).length + Object.keys(S.cards).length) S.onboarded = true;
const save = () => { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) {} };
const quiet = k => (S.quiet[k] || 0) > Date.now();
function applySettings() {
  const r = document.documentElement;
  r.dataset.size = S.settings.size;
  if (S.settings.theme === 'auto') delete r.dataset.theme; else r.dataset.theme = S.settings.theme;
  const dark = S.settings.theme === 'dark' || (S.settings.theme === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = dark ? '#0b1210' : '#f2f6f1';
}
applySettings();

// ===================== answer checking (many right answers) =====================
// Every answer is reduced to a canonical form before comparing, so "I'm fine, thanks" = "i am fine thanks",
// "500" = "five hundred", "color" = "colour". Each lesson item can also list other accepted answers ("also").
const CONTR = { "i'm": 'i am', "you're": 'you are', "we're": 'we are', "they're": 'they are', "he's": 'he is', "she's": 'she is',
  "it's": 'it is', "that's": 'that is', "what's": 'what is', "where's": 'where is', "who's": 'who is', "how's": 'how is',
  "there's": 'there is', "here's": 'here is', "let's": 'let us', "i'll": 'i will', "you'll": 'you will', "we'll": 'we will',
  "he'll": 'he will', "she'll": 'she will', "i'd": 'i would', "you'd": 'you would', "we'd": 'we would', "don't": 'do not',
  "doesn't": 'does not', "didn't": 'did not', "can't": 'cannot', "won't": 'will not', "isn't": 'is not', "aren't": 'are not',
  "wasn't": 'was not', "i've": 'i have', "you've": 'you have', "we've": 'we have', "haven't": 'have not', "hasn't": 'has not',
  "couldn't": 'could not', "wouldn't": 'would not', "shouldn't": 'should not' };
// the same contractions typed without the apostrophe (only the ones that are not real words)
const NOAPOS = { im: 'i am', youre: 'you are', its: 'it is', thats: 'that is', whats: 'what is', wheres: 'where is', whos: 'who is',
  dont: 'do not', doesnt: 'does not', didnt: 'did not', cant: 'cannot', isnt: 'is not', arent: 'are not', ive: 'i have',
  theres: 'there is', hes: 'he is', shes: 'she is', lets: 'let us', havent: 'have not', wasnt: 'was not' };
const SPELL = { color: 'colour', colors: 'colours', favorite: 'favourite', mom: 'mum', okay: 'ok', gray: 'grey', center: 'centre',
  neighbor: 'neighbour', moto: 'moto', motorbike: 'motorbike', 'byebye': 'bye bye', gonna: 'going to', wanna: 'want to',
  gotta: 'have got to', pls: 'please', plz: 'please', u: 'you', thanx: 'thanks', thx: 'thanks', television: 'tv', telephone: 'phone',
  liter: 'litre', liters: 'litres', meter: 'metre', meters: 'metres', theater: 'theatre' };
const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen',
  'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const NUMW = new Set([...ONES, ...TENS.filter(Boolean), 'hundred', 'thousand']);
function numWords(n) {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '');
  if (n < 1000) return ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + numWords(n % 100) : '');
  if (n < 1e6) return numWords(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? ' ' + numWords(n % 1000) : '');
  return String(n);
}
const ORD = { one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' };
function ordWords(n) { // 5 -> fifth, 21 -> twenty first
  const w = numWords(n).split(' '), l = w.pop();
  return [...w, ORD[l] || (l.endsWith('y') ? l.slice(0, -1) + 'ieth' : l + 'th')].join(' ');
}
function canon(s, digits) {
  s = ' ' + String(s || '').toLowerCase().replace(/[’‘`´]/g, "'") + ' ';
  s = s.replace(/(\d),(\d{3})/g, '$1$2').replace(/(\d+):00/g, "$1 o'clock").replace(/\.\.\./g, ' ').replace(/-/g, ' ');
  s = s.replace(/\b(\d{1,3})(st|nd|rd|th)\b/g, (m, d) => ' ' + ordWords(+d) + ' ');
  s = s.replace(/[a-z]+'[a-z]+/g, w => CONTR[w] || w).replace(/\bcan not\b/g, 'cannot');
  s = s.replace(/'/g, '').replace(/[^a-z0-9]+/g, ' ').replace(/\d+/g, d => ' ' + (digits || d.length > 6 || (d.length > 1 && d[0] === '0') ? d.split('').map(x => ONES[+x]).join(' ') : numWords(+d)) + ' ');
  let w = s.trim().split(/\s+/).filter(Boolean).flatMap(x => (NOAPOS[x] || SPELL[x] || x).split(' '));
  w = w.map((x, i) => (x === 'a' && (w[i + 1] === 'hundred' || w[i + 1] === 'thousand') ? 'one' : x));
  w = w.filter((x, i) => !(x === 'and' && NUMW.has(w[i - 1]) && NUMW.has(w[i + 1])));
  return w.join(' ');
}
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
let KNOWN = new Set(['a', 'an', 'the', 'he', 'she', 'it', 'is', 'am', 'are', 'in', 'on', 'at', 'to', 'i', 'you', 'we', 'they',
  'his', 'her', 'my', 'your', 'this', 'that', 'these', 'those', 'not', 'no', 'yes', 'and', 'or', 'of', 'for', 'do', 'can']);
// Words that only add politeness. Leaving one out, or adding one, is never a mistake.
const SOFT = new Set(['please']);
const SOFT_LEAD = new Set(['oh', 'well', 'ok', 'so']); // "Oh, ..." "Well, ..." at the start of a sentence
const ARTICLES = new Set(['a', 'an', 'the']);
// Kinyarwanda does not show whether "he" or "she" is meant ("Ni muremure" = he/she is tall), so when she translates
// FROM Kinyarwanda either is right, unless the sentence itself says who it is (husband, sister, Grace...).
const GENDER = { he: 'HE', she: 'HE', him: 'HIM', his: 'HIS', her: 'HIS', hers: 'HISS', himself: 'SELF', herself: 'SELF' };
const GENDERED = new Set(['husband', 'wife', 'man', 'woman', 'men', 'women', 'boy', 'girl', 'boys', 'girls', 'brother', 'brothers',
  'sister', 'sisters', 'son', 'sons', 'daughter', 'daughters', 'mother', 'mum', 'mama', 'father', 'dad', 'papa', 'aunt', 'uncle',
  'grandmother', 'grandfather', 'mr', 'mrs', 'ms', 'miss', 'sir', 'madam', 'lady', 'businesswoman', 'businessman', 'king', 'queen',
  'grace', 'alice', 'benia', 'eric', 'chris']);
function sameWords(aw, iw) { // equal, or equal apart from small typos: 'exact' | 'typo' | null
  if (aw.length !== iw.length) return null;
  let diff = 0;
  for (let k = 0; k < aw.length; k++) {
    if (aw[k] === iw[k]) continue;
    // a slip that makes another real word ("he" for "she") is a real mistake, not a typo
    if (aw[k].length < 4 || KNOWN.has(iw[k]) || lev(aw[k], iw[k]) > (aw[k].length >= 8 ? 2 : 1)) return null;
    diff++;
  }
  return diff ? 'typo' : 'exact';
}
const dropSoft = w => { const out = w.filter(x => !SOFT.has(x)); while (out.length > 2 && SOFT_LEAD.has(out[0])) out.shift(); return out.length ? out : w; };
const neutral = w => w.map(x => GENDER[x] || x);
const noArticles = w => { const out = w.filter(x => !ARTICLES.has(x)); return out.length ? out : w; };
// Is `input` one of the right answers? Returns { ok, ans, typo, warn, notes }.
//  - exact match, or a small typo in a long word: right
//  - "please" left out or added: right (with a tip)
//  - he/she swapped when translating from Kinyarwanda and nothing in the sentence says who: right (with a note)
//  - only a / an / the missing, added or swapped: nearly right (counts, but shown in yellow)
function judge(input, answers, opt = {}) {
  const c = canon(input);
  if (!c) return { ok: false };
  const iw = c.split(' '), cands = answers.map(a => ({ raw: a, w: canon(a).split(' ') }));
  const lv = [
    { f: w => w },
    { f: dropSoft, soft: true },
    { f: w => neutral(dropSoft(w)), soft: true, gender: true },
    { f: w => noArticles(opt.fromRw ? neutral(dropSoft(w)) : dropSoft(w)), soft: true, gender: opt.fromRw, art: true }
  ];
  for (const L of lv) {
    if (L.gender && !opt.fromRw) continue;
    for (const a of cands) {
      if (L.gender && [...a.w, ...iw].some(x => GENDERED.has(x))) continue;
      const m = sameWords(L.f(a.w), L.f(iw));
      if (!m) continue;
      const notes = [];
      const has = (w, set) => w.some(x => set.has(x));
      if (L.soft && has(a.w, SOFT) && !has(iw, SOFT)) notes.push('💡 Ushobora no kongeraho “please”: bigaragaza ikinyabupfura. · Adding “please” sounds more polite.');
      if (L.gender && a.w.filter(x => GENDER[x]).join() !== iw.filter(x => GENDER[x]).join())
        notes.push('💡 Mu Kinyarwanda ntibigaragara niba ari umugabo cyangwa umugore, bityo “he” na “she” byombi ni byo. · Kinyarwanda does not show he or she, so both are right.');
      if (L.art && a.w.filter(x => ARTICLES.has(x)).join() !== iw.filter(x => ARTICLES.has(x)).join())
        notes.push('⚠️ Witondere utujambo “a”, “an” na “the”. · Watch the little words a, an and the.');
      return { ok: true, ans: a.raw, typo: m === 'typo', warn: m === 'typo' || (L.art && notes.some(n => n.startsWith('⚠️'))), notes: [...new Set(notes)] };
    }
  }
  return { ok: false };
}
const answersOf = it => [it.en, ...(it.also || [])];
const rwKey = s => s.toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim();
const rwKeys = it => new Set([it.rw, ...(it.rw_also || [])].flatMap(s => s.split(/\s*\/\s*/)).map(rwKey).filter(Boolean));
const enKeys = it => new Set(answersOf(it).map(canon));
const overlaps = (a, b) => { for (const x of a) if (b.has(x)) return true; return false; };
// Wrong options for a multiple-choice question. An option that shares ANY meaning with the right answer
// (e.g. "Excuse me" and "Sorry" can both be "Mbabarira") is never offered as "wrong".
function distractors(it, pool, n) {
  const rk = rwKeys(it), ek = enKeys(it), seenR = new Set([rwKey(it.rw)]), seenE = new Set([canon(it.en)]), out = [];
  for (const o of shuffle(pool)) {
    if (out.length >= n) break;
    if (o.id === it.id || overlaps(rk, rwKeys(o)) || overlaps(ek, enKeys(o))) continue;
    const r = rwKey(o.rw), e = canon(o.en);
    if (seenR.has(r) || seenE.has(e)) continue;
    seenR.add(r); seenE.add(e); out.push(o);
  }
  return out;
}
function matchSet(items, n, r) { // items that can be matched without any two sharing a meaning
  const out = [];
  for (const it of shuffle(items, r)) {
    if (out.length >= n) break;
    if (out.some(o => overlaps(rwKeys(o), rwKeys(it)) || overlaps(enKeys(o), enKeys(it)))) continue;
    out.push(it);
  }
  return out;
}

// ===================== course data =====================
const BLOCKS = [
  { k: 'review', rw: 'Gusubiramo', en: 'Review', min: 10, ic: '🔁' },
  { k: 'sound', rw: 'Amajwi', en: 'Sound lab', min: 15, ic: '👂' },
  { k: 'lesson', rw: 'Isomo rishya', en: 'New lesson', min: 20, ic: '📖' },
  { k: 'listen', rw: 'Kumva', en: 'Listening', min: 20, ic: '🎧' },
  { k: 'speak', rw: 'Kuvuga', en: 'Speaking', min: 15, ic: '🗣️' },
  { k: 'write', rw: 'Kwandika', en: 'Writing', min: 10, ic: '✍️' }
];
const STEPS = [1, 3, 7, 21]; // spaced review: days until the next review at each level
let WEEKS = [], DAYS = [], SOUNDS = {}, ITEMS = {};
async function loadCourse() {
  const get = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); });
  const idx = await get('lessons/index.json');
  SOUNDS = await get('lessons/sounds.json');
  WEEKS = await Promise.all(idx.weeks.map(n => get('lessons/week-' + pad(n) + '.json')));
  for (const w of WEEKS) {
    for (const d of w.days) { DAYS.push(d); for (const it of d.items) ITEMS[it.id] = it; }
    DAYS.push({ id: 'w' + pad(w.week) + 'd7', week: w.week, day: 7, test: true, gate: w.gate, title: { en: 'Weekly test', rw: "Ikizamini cy'icyumweru" } });
  }
  const add = t => t && canon(t).split(' ').forEach(w => KNOWN.add(w));
  for (const d of DAYS) {
    for (const it of d.items || []) { answersOf(it).forEach(add); add(it.ex && it.ex.en); }
    for (const l of d.dialogue || []) add(l.en);
  }
  for (const id in S.cards) if (!S.cards[id].due) S.cards[id].due = addDays(today(), 60); // cards mastered in the old version
}
const dayIdx = id => DAYS.findIndex(d => d.id === id);
const unlocked = i => i === 0 || !!S.done[DAYS[i - 1].id];
function curDay() {
  let i = S.cur ? dayIdx(S.cur) : -1;
  if (i < 0 || !unlocked(i)) { i = DAYS.findIndex(d => !S.done[d.id]); if (i < 0) i = DAYS.length - 1; }
  return DAYS[i];
}
const itemsUpTo = day => DAYS.slice(0, dayIdx(day.id) + 1).flatMap(d => d.items || []);
const learned = () => Object.keys(S.cards).filter(id => ITEMS[id]).map(id => ITEMS[id]);
function sentenceOf(it) {
  if (it.ex && !isFrame(it.ex.en) && words(it.ex.en).length >= 3) return { en: it.ex.en, rw: it.ex.rw, item: it };
  if (!isFrame(it.en) && words(it.en).length >= 3) return { en: it.en, rw: it.rw, also: it.also, item: it };
  return null;
}
const sentencesOf = items => items.map(sentenceOf).filter(Boolean);

// ===================== audio =====================
const hasTTS = 'speechSynthesis' in window;
let voices = [];
function loadVoices() { if (hasTTS) voices = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); }
if (hasTTS) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
function voice() { return voices.find(v => v.name === S.settings.voice) || voices.find(v => /en[-_]US/i.test(v.lang)) || voices[0] || null; }
let speakTok = 0, lastCancel = 0, curUtt = null;
const talking = on => document.documentElement.classList.toggle('tts', on);
function stopAudio() { speakTok++; talking(false); if (hasTTS) { speechSynthesis.cancel(); lastCancel = Date.now(); } }
function speak(text, rate) {
  return new Promise(res => {
    if (!hasTTS || !text) return res();
    const tok = ++speakTok;
    // Chrome drops an utterance queued straight after cancel(), so cancel first and start a moment later.
    if (speechSynthesis.speaking || speechSynthesis.pending) { speechSynthesis.cancel(); lastCancel = Date.now(); }
    const wait = Math.max(0, 120 - (Date.now() - lastCancel));
    setTimeout(() => {
      if (tok !== speakTok) return res();
      if (!voices.length) loadVoices();
      const u = curUtt = new SpeechSynthesisUtterance(clean(text)); // keep a reference so it is not garbage-collected mid-speech
      const v = voice();
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US';
      u.rate = rate || S.settings.rate || 1;
      let fin = false;
      const end = () => { if (!fin) { fin = true; if (tok === speakTok) talking(false); res(); } };
      u.onstart = () => { if (tok === speakTok) talking(true); };
      u.onend = end;
      u.onerror = e => { if (e.error !== 'interrupted' && e.error !== 'canceled') ttsProblem(e.error); end(); };
      setTimeout(end, 2000 + text.length * 130 / u.rate);
      speechSynthesis.resume();
      speechSynthesis.speak(u);
    }, wait);
  });
}
const auto = (text, rate) => { if (S.settings.autoplay && !quiet('listen')) speak(text, rate); };
let ttsWarned = false;
function ttsProblem(why) {
  if (ttsWarned) return; ttsWarned = true;
  toast('Ijwi ntirikunze. Reba ko ijwi rya telefoni rifunguye, cyangwa uhitemo irindi jwi muri Aho ugeze → Ijwi. (' + why + ')', 9000);
}
const playBtns = text => h('div', { class: 'row' },
  h('button', { class: 'btn sec', onclick: () => speak(text) }, '🔊 Umva'),
  h('button', { class: 'btn sec', onclick: () => speak(text, 0.6) }, '🐢 Buhoro'));
const bigPlay = (text, rate) => h('div', { class: 'bigplay' },
  h('button', { class: 'play', 'aria-label': 'Umva', onclick: () => speak(text, rate) }, raw(SPK)),
  h('button', { class: 'play slow', 'aria-label': 'Buhoro', onclick: () => speak(text, 0.6) }, '🐢'));
// a sentence whose words can each be tapped to hear them alone
function tapWords(text, cls = 'en') {
  return h('div', { class: cls }, words(text).map((w, i) => [i ? ' ' : null,
    h('span', { class: 'w', onclick: e => { e.stopPropagation(); const s = e.currentTarget; s.classList.add('hl'); setTimeout(() => s.classList.remove('hl'), 700); speak(w.replace(/[^A-Za-z0-9'’-]/g, ''), 0.75); } }, w)]));
}
// short sounds for right / wrong (Web Audio, no files needed)
let AC = null;
function tone(freqs, type = 'sine', dur = 0.11) {
  if (!S.settings.sfx) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime;
    freqs.forEach((f, i) => {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + i * dur); g.gain.exponentialRampToValueAtTime(0.18, t + i * dur + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (i + 1) * dur);
      o.connect(g).connect(AC.destination); o.start(t + i * dur); o.stop(t + (i + 1) * dur + 0.02);
    });
  } catch (e) {}
}
const sfxGood = () => tone([660, 990]);
const sfxTick = () => tone([880], 'sine', 0.07);
const sfxWin = () => tone([523, 659, 784, 1047], 'sine', 0.1);
const sfxBad = () => { tone([200, 160], 'triangle', 0.13); if (S.settings.sfx && navigator.vibrate) navigator.vibrate(60); };

// speech recognition: checks her pronunciation word by word, where the browser supports it
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function listen() {
  return new Promise(res => {
    let got = false, r;
    try { r = new SR(); } catch (e) { return res(null); }
    r.lang = 'en-US'; r.maxAlternatives = 4;
    r.onresult = e => { got = true; res(Array.from(e.results[0]).map(a => a.transcript)); };
    r.onerror = () => { if (!got) res(null); };
    r.onend = () => { if (!got) res(null); };
    try { r.start(); } catch (e) { res(null); }
  });
}
function speechCheck(answers, alts) {
  let best = null;
  for (const a of answers) {
    const tw = canon(a).split(' ');
    for (const s of alts.flatMap(x => [canon(x), canon(x, true)])) {
      const sw = new Set(s.split(' '));
      const marks = tw.map(w => ({ w, ok: sw.has(w), soft: SOFT.has(w) && !sw.has(w) }));
      const hard = marks.filter(m => !m.soft);
      const score = hard.length ? hard.filter(m => m.ok).length / hard.length : 0;
      if (!best || score > best.score) best = { score, marks, said: s };
    }
  }
  return best;
}
function sayWidget(answers) {
  if (!SR || quiet('speak')) return null;
  answers = [].concat(answers);
  const out = h('div', { class: 'said' });
  const b = h('button', { class: 'btn mic', onclick: async () => {
    stopAudio(); b.disabled = true; b.textContent = '🎤 Vuga ubu…'; b.classList.add('rec');
    const alts = await listen();
    b.disabled = false; b.textContent = '🎤 Ongera uvuge'; b.classList.remove('rec');
    if (!alts) { out.replaceChildren(h('p', { class: 'fb bad' }, 'Sinakumvise. Ongera ugerageze.')); return; }
    const r = speechCheck(answers, alts), ok = r.score >= 0.7;
    (ok ? sfxGood : sfxBad)();
    out.replaceChildren(h('p', { class: 'fb ' + (ok ? 'good' : 'bad') }, ok ? '✓ Ni byo! Wavuze neza.' : 'Ongera ugerageze. Amagambo atukura ntiyumvikanye neza.'),
      h('div', { class: 'marks' }, r.marks.map(m => [h('span', { class: 'mk ' + (m.ok ? 'ok' : m.soft ? 'soft' : 'no') }, m.w), ' '])),
      h('small', {}, 'Telefoni yumvise: “' + r.said + '”'));
  } }, '🎤 Vuga');
  const wrap = h('div', {}, b, out, h('button', { class: 'link', onclick: () => { S.quiet.speak = Date.now() + 3600e3; save(); wrap.remove(); toast('Ntituzagusaba kuvuga mu isaha imwe. / No speaking for one hour.'); } }, '🙊 Sinshobora kuvuga ubu'));
  return wrap;
}
// record and replay her own voice; nothing leaves the phone
function recWidget() {
  if (!navigator.mediaDevices || !window.MediaRecorder) return null;
  let mr, chunks, url;
  const play = h('button', { class: 'btn sec', disabled: true, onclick: () => new Audio(url).play() }, '▶ Iyumve');
  const b = h('button', { class: 'btn sec', onclick: async () => {
    if (mr && mr.state === 'recording') { mr.stop(); return; }
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunks = []; mr = new MediaRecorder(st);
      mr.ondataavailable = e => chunks.push(e.data);
      mr.onstop = () => {
        st.getTracks().forEach(t => t.stop());
        if (url) URL.revokeObjectURL(url);
        url = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType }));
        play.disabled = false; b.textContent = '⏺ Ifate amajwi';
      };
      mr.start(); b.textContent = '⏹ Hagarika';
    } catch (e) { b.textContent = '🎤 Ntibikunze'; }
  } }, '⏺ Ifate amajwi');
  return h('div', { class: 'row' }, b, play);
}

// ===================== progress bookkeeping =====================
function addTime(t0) { const m = Math.min(40, (Date.now() - t0) / 60000); S.minutes[today()] = (S.minutes[today()] || 0) + m; save(); return m; }
function mistake(it) {
  const m = S.mistakes[it.en] || (S.mistakes[it.en] = { rw: it.rw || '', n: 0 });
  if (it.id) m.id = it.id;
  m.n++; m.last = today(); m.open = true; save();
}
// a mistake answered correctly in practice leaves the practice list, but stays in the log for Chris
function fixMistake(it) { const m = S.mistakes[it.en]; if (m) { m.open = false; save(); } }
const active = d => !!(S.dates[d] || S.frozen[d]);
function streak() {
  let d = today(), n = 0;
  if (!active(d)) d = addDays(d, -1);
  while (active(d)) { n++; d = addDays(d, -1); }
  return n;
}
let FROZE = 0;
function applyFreeze() { // a "freeze" earned by passing a weekly test covers a missed day
  const y = addDays(today(), -1);
  if (active(y) || !S.freezes) return;
  const gap = [y]; let d = addDays(y, -1);
  while (gap.length <= S.freezes && !active(d)) { gap.push(d); d = addDays(d, -1); }
  if (!active(d) || gap.length > S.freezes) return;
  gap.forEach(g => { S.frozen[g] = true; }); S.freezes -= gap.length; FROZE = gap.length; save();
}
function grade(id, q) { // q: 0 = did not know, 1 = hard, 2 = knew it
  const c = S.cards[id] || (S.cards[id] = { s: 0 });
  if (q === 0) { c.s = 0; c.lapses = (c.lapses || 0) + 1; c.due = addDays(today(), 1); }
  else if (q === 1) c.due = addDays(today(), Math.max(1, Math.round((STEPS[c.s] || 40) / 2)));
  else { c.s++; c.due = addDays(today(), STEPS[c.s] || 60); }
  save();
}
function introduce(day) { for (const it of day.items) if (!S.cards[it.id]) S.cards[it.id] = { s: 0, due: addDays(today(), STEPS[0]) }; save(); }
function blockDone(day, k) {
  (S.blocks[day.id] || (S.blocks[day.id] = {}))[k] = true;
  S.dates[today()] = true;
  if (BLOCKS.every(b => S.blocks[day.id][b.k])) S.done[day.id] = S.done[day.id] || today();
  save();
}

// ===================== navigation and the phone's back button =====================
const app = () => $('#app');
const put = (...kids) => { const a = app(); a.replaceChildren(...kids.flat(Infinity).filter(keep)); a.dataset.v = VIEW; if (VIEW !== 'run') stagger(a); };
let VIEW = 'home', RUN = null, CLEAN = null, trapped = false;
const PARENT = { phrases: 'practice', hands: 'practice', sounds: 'practice', check: 'progress', summary: 'home', gate: 'home' };
function trap() { if (!trapped) { history.pushState({ t: Date.now() }, ''); trapped = true; } }
window.addEventListener('popstate', () => {
  trapped = false;
  if (RUN) { RUN.back(); return; }
  if (VIEW !== 'home' && VIEW !== 'onb') go(PARENT[VIEW] || 'home');
});
function go(v) {
  if (CLEAN) { CLEAN(); CLEAN = null; }
  const same = v === VIEW && !RUN;
  VIEW = v; RUN = null; stopAudio();
  $('#nav').hidden = false;
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.v === (PARENT[v] && PARENT[v] !== 'home' ? PARENT[v] : v)));
  if (v !== 'home') trap();
  VIEWS[v]();
  if (!same) window.scrollTo(0, 0);
}

// ===================== the step runner (one exercise at a time) =====================
const Q = (rw, en) => h('p', { class: 'q' }, rw, h('small', {}, en));
const PRAISE = ['Ni byo!', 'Byiza cyane!', 'Wakoze neza!', 'Ni ukuri!', 'Komereza aho!', 'Uri intwari!'];
function run(o) { // o: { steps, done(summary), key?, seed?, start?, test? }
  stopAudio();
  if (CLEAN) { CLEAN(); CLEAN = null; }
  const st = { steps: o.steps, i: 0, res: {}, t0: Date.now(), combo: 0 };
  $('#nav').hidden = true;
  const fill = h('i'), cnt = h('span', { class: 'cnt' }), body = h('div', { class: 'stepbody' });
  const sheet = h('div', { class: 'sheet', hidden: true, 'aria-live': 'polite' });
  const backB = h('button', { class: 'btn ghost back', 'aria-label': 'Subira inyuma', title: 'Subira inyuma / Back', onclick: () => move(-1) }, '←');
  const main = h('button', { class: 'btn main' }, 'Komeza →');
  const combo = h('span', { class: 'combo', hidden: true, title: 'Ibisubizo bikurikiranye · In a row' });
  VIEW = 'run';
  put(
    h('div', { class: 'runtop' }, h('button', { class: 'x', 'aria-label': 'Funga', title: 'Funga (aho ugeze harabikwa)', onclick: exit }, '✕'), h('div', { class: 'bar' }, fill), combo, cnt),
    body, h('div', { class: 'foot' }, sheet, h('div', { class: 'footrow' }, backB, main)));
  trap();
  const skipQ = s => s && s.audioOnly && quiet('listen');
  function exit() { stopAudio(); addTime(st.t0); RUN = null; go('home'); }
  function move(dir) {
    stopAudio();
    let j = st.i + dir;
    while (j >= 0 && j < st.steps.length && skipQ(st.steps[j])) j += dir;
    if (j < 0) return;
    st.i = j;
    if (o.key) { S.resume = { key: o.key, seed: o.seed, i: j }; save(); }
    if (j >= st.steps.length) return finish();
    render(dir);
  }
  function finish() {
    const mins = addTime(st.t0); RUN = null;
    if (o.key) { S.resume = null; save(); }
    let n = 0, ok = 0;
    st.steps.forEach((s, i) => { if (s.graded && !s.isRetry && i in st.res) { n++; if (st.res[i]) ok++; } });
    o.done({ n, ok, mins });
  }
  function render(dir = 0) {
    const step = st.steps[st.i];
    window.__step = step;
    fill.style.width = (st.i / st.steps.length * 100) + '%';
    cnt.textContent = (st.i + 1) + '/' + st.steps.length;
    backB.disabled = st.i === 0;
    sheet.hidden = true; main.hidden = false;
    body.replaceChildren(); window.scrollTo(0, 0);
    body.className = 'stepbody'; if (dir && !RM()) { void body.offsetWidth; body.classList.add(dir > 0 ? 'in-r' : 'in-l'); }
    if (step.isRetry) body.append(h('div', { class: 'tag retry' }, '🔁 Ongera ugerageze · Try again'));
    if (step.graded) api.wait(); else api.ready();
    step.render(body, api);
  }
  const api = {
    ready(label) { main.textContent = label || 'Komeza →'; main.disabled = false; main.onclick = () => move(1); },
    wait(label) { main.textContent = label || 'Komeza →'; main.disabled = true; main.onclick = null; },
    action(label, fn, enabled = true) { main.textContent = label; main.disabled = !enabled; main.onclick = fn; },
    hide() { main.hidden = true; },
    next: () => move(1),
    first: () => !(st.i in st.res),
    record(ok) { if (!(st.i in st.res)) st.res[st.i] = ok; },
    answer(ok, info = {}) {
      const step = st.steps[st.i];
      if (!(st.i in st.res)) {
        st.res[st.i] = ok;
        if (step.srs && step.item) grade(step.item.id, ok ? 2 : 0);
        if (!ok && step.item) mistake(step.item);
        if (ok && step.fix && step.item) fixMistake(step.item);
        if (!ok && step.retry && !step.isRetry && !o.test) st.steps.push(Object.assign({}, step, { isRetry: true }));
      }
      const cls = info.cls || (ok ? (info.typo || info.warn ? 'warn' : 'good') : 'bad');
      const firstTry = !step.isRetry && st.res[st.i] === ok;
      if (ok && firstTry) st.combo++; else if (!ok) st.combo = 0;
      const milestone = ok && [3, 5, 10, 15, 20, 30].includes(st.combo);
      combo.hidden = st.combo < 2; combo.textContent = '🔥 ×' + st.combo; if (ok && st.combo >= 2) replay(combo, 'bump');
      if (milestone) { sfxWin(); setTimeout(() => burstAt(main, 22, 0.9), 120); } else (cls === 'bad' ? sfxBad : sfxGood)();
      if (cls === 'bad') replay(body.querySelector('.card, .slot'), 'shake');
      sheet.className = 'sheet ' + cls;
      sheet.replaceChildren(); add(sheet, h('div', { class: 'ico', 'aria-hidden': 'true' }, cls === 'bad' ? '✗' : cls === 'warn' ? '!' : '✓'), h('div', { class: 'sbody' },
        h('div', { class: 'sh-t' }, (info.title || (ok ? (info.typo ? 'Hafi cyane! Witondere imyandikire.' : info.warn ? 'Hafi! Byemewe, ariko witondere.' : PRAISE[Math.floor(Math.random() * PRAISE.length)]) : 'Si byo')).replace(/^[✓✗]\s*/, '')),
        milestone && h('div', { class: 'sh-o' }, '🔥 ' + st.combo + ' bikurikiranye ni byo! · ' + st.combo + ' in a row!'),
        info.answer && h('div', { class: 'sh-a' }, h('span', {}, h('small', {}, ok ? 'Igisubizo: ' : 'Igisubizo nyacyo: '), h('b', {}, info.answer)),
          h('button', { class: 'mini', 'aria-label': 'Umva', onclick: () => speak(info.speak || info.answer) }, '🔊')),
        info.rw && h('div', { class: 'sh-o' }, info.rw),
        (info.notes || []).map(n => h('div', { class: 'sh-n' }, n)),
        info.also && info.also.length && h('div', { class: 'sh-o' }, h('small', {}, 'Nanone byemewe / Also right: '), info.also.join(' · ')),
        info.rwAlso && info.rwAlso.length && h('div', { class: 'sh-o' }, h('small', {}, 'Mu Kinyarwanda nanone: '), info.rwAlso.join(' · '))));
      sheet.hidden = false;
      api.ready();
      if (info.say) speak(info.say);
    }
  };
  RUN = { back: () => { if (st.i > 0) { move(-1); trap(); } else exit(); } };
  st.i = Math.max(0, Math.min(o.start || 0, st.steps.length - 1));
  while (st.i < st.steps.length - 1 && skipQ(st.steps[st.i])) st.i++;
  render();
}
const quietLink = api => h('button', { class: 'link', onclick: () => { S.quiet.listen = Date.now() + 3600e3; save(); toast('Imyitozo yo kumva izagaruka mu isaha imwe. / Listening exercises paused for one hour.'); api.next(); } }, '🔇 Sinshobora kumva ubu');
function textInput(onEnter) {
  return h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'sentences', spellcheck: 'false', enterkeyhint: 'done',
    placeholder: 'Andika hano… / Type here…', onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); onEnter(); } } });
}
const tileWords = s => words(s.replace(/[.,!?]/g, ''));
function extraWords(en, pool, n) {
  const have = new Set(canon(en).split(' ')), out = new Set();
  for (const it of shuffle(pool)) {
    for (const w of tileWords(it.en)) if (/^[a-z']+$/.test(w) && !have.has(canon(w)) && out.size < n) out.add(w);
    if (out.size >= n) break;
  }
  return [...out];
}
function tileBoard(ws, extras, onchange) {
  const slot = h('div', { class: 'slot', 'aria-label': 'Igisubizo cyawe' }), bank = h('div', { class: 'tiles' });
  shuffle(ws.concat(extras)).forEach(w => {
    const b = h('button', { class: 'tile', onclick: () => {
      const r0 = b.getBoundingClientRect();
      if (b.parentNode === bank) { slot.append(b); speak(w, 0.9); } else bank.append(b);
      const r1 = b.getBoundingClientRect();
      if (b.animate && !RM()) b.animate([{ transform: `translate(${r0.left - r1.left}px,${r0.top - r1.top}px)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
      onchange && onchange();
    } }, w);
    bank.append(b);
  });
  const el = h('div', {}, slot, bank);
  return { el, value: () => [...slot.children].map(b => b.textContent).join(' '), lock: () => el.classList.add('locked') };
}

// ===================== exercise types =====================
const stepInfo = (...nodes) => ({ render(el) { add(el, ...nodes); } });

function stepCard(it) {
  return { render(el) {
    add(el, h('div', { class: 'tag' }, '✨ Ijambo rishya · New'),
      h('div', { class: 'card new' }, tapWords(it.en), h('div', { class: 'say' }, it.say), h('div', { class: 'rw' }, it.rw),
        (it.rw_also || []).length && h('div', { class: 'also' }, h('small', {}, 'Bishobora no gusobanura:'), it.rw_also.map(a => h('span', { class: 'alt' }, a))),
        (it.also || []).length && h('div', { class: 'also' }, h('small', {}, 'Ushobora no kuvuga (kanda wumve):'), it.also.map(a => h('button', { class: 'alt', onclick: () => speak(a) }, a))),
        it.ex && h('div', { class: 'ex' }, tapWords(it.ex.en, 'exen'), h('div', { class: 'exrw' }, it.ex.rw),
          h('button', { class: 'mini', onclick: () => speak(it.ex.en) }, '🔊 Interuro'))),
      playBtns(it.en), sayWidget(answersOf(it)), h('p', { class: 'tip' }, '👆 Kanda ku ijambo kugira ngo uryumve ryonyine.'));
    auto(it.en);
  } };
}
function stepRepeat(r) {
  return { render(el) {
    add(el, Q('Umva, hanyuma usubiremo', 'Listen, then repeat'),
      h('div', { class: 'card' }, h('div', { class: 'en' }, r[0]), h('div', { class: 'say' }, r[1]), r[2] && h('div', { class: 'wrong' }, r[2])),
      playBtns(r[0]), recWidget(), sayWidget([r[0]]));
    auto(r[0], 0.8);
  } };
}
function stepPair(p) {
  return { graded: true, audioOnly: true, render(el, api) {
    const ans = Math.random() < 0.5 ? p.a : p.b; let done = false;
    const btns = [p.a, p.b].map(w => h('button', { class: 'opt big', onclick: () => {
      if (done) return; done = true;
      const ok = w === ans;
      btns.forEach(b => { b.disabled = true; if (b.textContent === ans) b.classList.add('ok'); else if (!ok) b.classList.add('no'); });
      add(el, h('div', { class: 'row' }, [p.a, p.b].map(x => h('button', { class: 'btn sec', onclick: () => speak(x, 0.8) }, '🔊 ' + x))));
      api.answer(ok, { answer: ans, speak: ans });
    } }, w));
    add(el, Q('Wumvise irihe jambo?', 'Which word did you hear?'), bigPlay(ans, 0.8), h('div', { class: 'opts two' }, btns), quietLink(api));
    auto(ans, 0.8);
  } };
}
// mode: 'listen' = hear it, pick the meaning; 'read' = read it, pick the meaning; 'rev' = see Kinyarwanda, pick the English
function stepChoose(it, pool, mode, opt = {}) {
  return { graded: true, retry: true, item: it, srs: opt.srs, fix: opt.fix, render(el, api) {
    const m = mode === 'listen' && quiet('listen') ? 'read' : mode;
    const options = shuffle([it, ...distractors(it, pool, 3)]);
    let done = false;
    if (m === 'listen') { add(el, Q('Umva, hanyuma uhitemo icyo bisobanura', 'Listen and choose the meaning'), bigPlay(it.en)); auto(it.en); }
    else if (m === 'read') { add(el, Q('Bisobanura iki?', 'What does it mean?'), h('div', { class: 'card' }, tapWords(it.en), h('div', { class: 'say' }, it.say)), h('p', {})); auto(it.en); }
    else add(el, Q('Hitamo Icyongereza', 'Choose the English'), h('div', { class: 'card' }, h('div', { class: 'rw big' }, it.rw)), h('p', {}));
    const btns = options.map(o => h('button', { class: 'opt', onclick: () => {
      if (done) return; done = true;
      const ok = o === it;
      btns.forEach((b, j) => { b.disabled = true; if (options[j] === it) b.classList.add('ok'); });
      if (!ok) btns[options.indexOf(o)].classList.add('no');
      api.answer(ok, { answer: it.en, rw: it.rw, speak: it.en, also: it.also, rwAlso: it.rw_also, say: m === 'rev' ? it.en : null });
    } }, m === 'rev' ? clean(o.en) : o.rw));
    add(el, h('div', { class: 'opts' }, btns), m === 'listen' && quietLink(api));
  } };
}
function stepMatch(items) {
  return { graded: true, pairs: items, render(el, api) {
    let sel = null, left = items.length, errs = 0;
    const bad = new Set();
    function tap(side, it, b) {
      if (b.disabled) return;
      if (side === 'L') speak(it.en);
      if (!sel || sel.side === side) { if (sel) sel.b.classList.remove('sel'); sel = { side, it, b }; b.classList.add('sel'); return; }
      const a = sel; sel = null; a.b.classList.remove('sel');
      if (a.it === it) {
        [a.b, b].forEach(x => { x.classList.add('done'); x.disabled = true; }); sfxTick();
        if (--left === 0) { if (!errs) burstAt(b, 16, 0.8); api.answer(errs === 0, { title: errs ? 'Warangije! Amakosa: ' + errs : 'Byose ni byo!', cls: errs ? 'warn' : 'good' }); }
      } else {
        errs++; sfxBad();
        [a.b, b].forEach(x => { x.classList.add('err'); setTimeout(() => x.classList.remove('err'), 600); });
        const w = a.side === 'L' ? a.it : it;
        if (!bad.has(w.id)) { bad.add(w.id); mistake(w); }
      }
    }
    const mk = (it, side) => { const b = h('button', { class: 'mt', onclick: () => tap(side, it, b) }, side === 'L' ? clean(it.en) : it.rw); return b; };
    add(el, Q("Huza Icyongereza n'Ikinyarwanda", 'Match the pairs'),
      h('div', { class: 'match' }, h('div', { class: 'col' }, shuffle(items).map(it => mk(it, 'L'))), h('div', { class: 'col' }, shuffle(items).map(it => mk(it, 'R')))));
  } };
}
// mode: 'listen' = put the words you hear in order; 'translate' = build the English for a Kinyarwanda sentence
function stepBuild(s, pool, mode) {
  return { graded: true, retry: true, item: s.item, sent: s, render(el, api) {
    const lis = mode === 'listen' && !quiet('listen');
    const board = tileBoard(tileWords(s.en), extraWords(s.en, pool, 2), () => api.action('Reba ✓', check, board.value() !== ''));
    function check() {
      const v = board.value(); if (!v) return; board.lock();
      const r = judge(v, [s.en, ...(s.also || [])], { fromRw: !lis });
      api.answer(r.ok, { typo: r.typo, warn: r.warn, notes: r.notes, answer: r.ok ? r.ans : s.en, rw: s.rw, speak: s.en, say: r.ok ? null : s.en });
    }
    add(el, lis ? Q('Tondeka amagambo wumvise', 'Put the words you hear in order') : Q('Hindura mu Cyongereza', 'Translate into English'),
      lis ? bigPlay(s.en) : h('div', { class: 'card' }, h('div', { class: 'rw big' }, s.rw)),
      lis && h('p', { class: 'en2 center' }, s.rw), board.el, lis && quietLink(api));
    api.action('Reba ✓', check, false);
    if (lis) auto(s.en);
  } };
}
function stepDict(s) {
  return { graded: true, retry: true, audioOnly: true, item: s.item, sent: s, render(el, api) {
    const inp = textInput(() => check());
    function check() {
      if (!canon(inp.value)) return; inp.disabled = true;
      const r = judge(inp.value, [s.en, ...(s.also || [])]);
      api.answer(r.ok, { typo: r.typo, warn: r.warn, notes: r.notes, answer: s.en, rw: s.rw, speak: s.en, say: r.ok ? null : s.en });
    }
    add(el, Q('Andika ibyo wumva', 'Type what you hear'), bigPlay(s.en), inp, quietLink(api));
    api.action('Reba ✓', check);
    auto(s.en);
  } };
}
function stepType(it, pool, opt = {}) {
  return { graded: true, retry: true, item: it, srs: opt.srs, fix: opt.fix, render(el, api) {
    const answers = answersOf(it), area = h('div'), hint = h('div', { class: 'hint' });
    let getVal = () => '', lock = () => {}, hints = 0;
    const toggle = h('button', { class: 'link', onclick: () => { S.settings.bank = !S.settings.bank; save(); draw(); } });
    function check() {
      if (!canon(getVal())) return; lock();
      const r = judge(getVal(), answers, { fromRw: true });
      api.answer(r.ok, { typo: r.typo, warn: r.warn, notes: r.notes, answer: r.ok ? r.ans : it.en, speak: r.ok ? r.ans : it.en, also: answers.filter(a => a !== (r.ok ? r.ans : it.en)), say: r.ok ? null : it.en });
    }
    function draw() {
      toggle.textContent = S.settings.bank ? '⌨️ Andika ukoresheje clavier' : '🧩 Hitamo mu magambo';
      if (S.settings.bank) {
        const b = tileBoard(tileWords(it.en), extraWords(it.en, pool, 3), () => api.action('Reba ✓', check, b.value() !== ''));
        area.replaceChildren(b.el); getVal = b.value; lock = b.lock; api.action('Reba ✓', check, false);
      } else {
        const inp = textInput(check);
        area.replaceChildren(inp); getVal = () => inp.value; lock = () => { inp.disabled = true; }; api.action('Reba ✓', check);
      }
    }
    const hintBtn = h('button', { class: 'link', onclick: () => { // reveal the first letters, a bit more each tap
      hints++; hint.textContent = words(it.en).map(w => w.slice(0, hints) + '_'.repeat(Math.max(0, w.replace(/[.,!?]/g, '').length - hints))).join(' ');
    } }, '💡 Mfasha (hint)');
    add(el, Q('Andika mu Cyongereza', 'Write it in English'), h('div', { class: 'card' }, h('div', { class: 'rw big' }, it.rw)), hint, area, h('div', { class: 'row' }, hintBtn, toggle));
    draw();
  } };
}
function stepFlash(it) { // spaced-review card that she grades herself
  return { graded: true, item: it, render(el, api) {
    api.hide();
    const flip = h('div', { class: 'flip' }, h('div', { class: 'fin' },
      h('div', { class: 'card face' }, h('div', { class: 'rw big' }, it.rw), h('small', {}, '🤔 Bivuge mu Cyongereza · Say it in English')),
      h('div', { class: 'card face back' }, h('div', { class: 'rw' }, it.rw), h('div', { class: 'ex' }), tapWords(it.en), h('div', { class: 'say' }, it.say),
        (it.also || []).length && h('div', { class: 'also' }, h('small', {}, 'Cyangwa:'), it.also.join(' · ')))));
    const grades = h('div', { class: 'grades', hidden: true }, [['Sinabimenye', 'Forgot', 0, 'warn'], ['Byari bigoye', 'Hard', 1, 'sec'], ['Nari mbizi', 'Easy', 2, '']].map(([rw, en, q, c]) =>
      h('button', { class: 'btn ' + c, onclick: () => { if (api.first()) { grade(it.id, q); if (!q) mistake(it); } api.record(q > 0); (q ? sfxGood : sfxBad)(); api.next(); } }, rw, h('small', {}, en))));
    const show = h('button', { class: 'btn', onclick: () => { flip.classList.add('on'); grades.hidden = false; show.hidden = true; speak(it.en); } }, '👁 Erekana igisubizo');
    add(el, Q('Bivuge mu Cyongereza, hanyuma urebe', 'Say it in English, then check'), flip, show, grades);
  } };
}
function stepShadow(s) {
  return { render(el) {
    add(el, Q('Umva, hanyuma usubiremo mu ijwi riranguruye', 'Listen, then repeat out loud'),
      h('div', { class: 'card' }, tapWords(s.en), h('div', { class: 'rw' }, s.rw)), playBtns(s.en), sayWidget([s.en, ...(s.also || [])]), recWidget());
    auto(s.en);
  } };
}
function stepRole(line, me) { // role-play: the phone speaks the other person, she answers as Benia
  return { render(el) {
    if (!me) {
      add(el, Q(line.who + ' aravuga', line.who + ' is speaking'), h('div', { class: 'card' }, tapWords(line.en), h('div', { class: 'rw' }, line.rw)), playBtns(line.en));
      auto(line.en); return;
    }
    const en = h('div', { hidden: true }, tapWords(line.en));
    add(el, Q('Ni wowe. Bivuge mu Cyongereza:', 'Your turn. Say it in English:'), h('div', { class: 'card' }, h('div', { class: 'rw big' }, line.rw), en),
      h('button', { class: 'btn sec', onclick: e => { en.hidden = false; e.currentTarget.remove(); speak(line.en); } }, '👁 Erekana'), sayWidget([line.en]), recWidget());
  } };
}
function stepDialogue(day) {
  return { render(el) {
    let token = 0;
    const AVC = ['#1a95d1', '#7b61ff', '#ff5d8f', '#11a99a', '#ff8a2a'];
    const lines = day.dialogue.map((l, j) => h('div', { class: 'line' + (l.who === 'Benia' ? ' me' : ''), style: '--i:' + j },
      h('span', { class: 'lav', 'aria-hidden': 'true', style: l.who === 'Benia' ? null : 'background:' + AVC[[...l.who].reduce((a, c) => a + c.charCodeAt(0), 0) % AVC.length] }, l.who[0]),
      h('div', { class: 'bub' }, h('b', {}, l.who), tapWords(l.en, 'len'), h('span', { class: 'lrw' }, l.rw),
        h('button', { class: 'mini', 'aria-label': 'Umva', onclick: () => { token++; speak(l.en); } }, '🔊'))));
    const play = h('button', { class: 'btn sec', onclick: async () => {
      const my = ++token;
      for (let j = 0; j < lines.length; j++) {
        if (my !== token || !el.isConnected) break;
        lines.forEach(x => x.classList.remove('now')); lines[j].classList.add('now'); lines[j].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        await speak(day.dialogue[j].en);
      }
      lines.forEach(x => x.classList.remove('now'));
    } }, '▶ Umva ikiganiro cyose');
    add(el, h('h2', {}, ...two('Ikiganiro', 'Dialogue')), play, lines);
  } };
}
function stepWrite(day) {
  return { render(el) {
    const ta = h('textarea', { rows: 6, placeholder: 'Andika hano… / Write here…', oninput: () => { S.journal[day.id] = { t: ta.value, d: today() }; save(); } });
    ta.value = (S.journal[day.id] || {}).t || '';
    const ex = h('div', { class: 'note', hidden: true }, sentencesOf(day.items).slice(0, 4).map(s => h('div', {}, '• ' + s.en)));
    add(el, h('div', { class: 'tag' }, '✍️ Kwandika kwawe · Free writing'), h('h2', {}, 'Andika ku buzima bwawe'),
      h('p', {}, "Andika interuro 3 kugeza kuri 5 mu Cyongereza, ukoresheje amagambo y'uyu munsi. Nta manota ahari: ni imyitozo yawe. Chris azabisoma."),
      h('p', { class: 'en2' }, "Write 3–5 English sentences using today's phrases. No score; Chris can read them later."),
      ta, h('div', { class: 'row' }, h('button', { class: 'btn sec', onclick: () => { ex.hidden = !ex.hidden; } }, '💡 Ingero'),
        h('button', { class: 'btn sec', onclick: () => speak(ta.value) }, '🔊 Umva')), ex);
  } };
}

// ===================== building each block =====================
function soundSteps(key, pairs, r) {
  const u = SOUNDS[key];
  return [stepInfo(h('div', { class: 'tag' }, '👂 ' + u.title.en), h('h1', {}, u.title.rw), h('div', { class: 'card left' }, u.explain_rw), h('div', { class: 'note' }, '👄 ' + u.mouth_rw)),
    ...u.repeat.map(stepRepeat), ...pairs.concat(shuffle(pairs, r)).map(stepPair)];
}
function reviewSteps(day, r) {
  const due = Object.keys(S.cards).filter(id => ITEMS[id] && S.cards[id].due && S.cards[id].due <= today())
    .sort((a, b) => (S.cards[a].due < S.cards[b].due ? -1 : 1)).slice(0, 24).map(id => ITEMS[id]);
  const pool = learned().concat(itemsUpTo(day));
  if (!due.length) {
    const earlier = DAYS.slice(0, dayIdx(day.id)).flatMap(d => d.items || []);
    const msg = h('div', { class: 'note' }, 'Uyu munsi nta magambo agomba gusubirwamo. ', earlier.length ? 'Reka twitoze gato ku yo wize mbere.' : 'Amagambo wiga uyu munsi azagaruka ejo.',
      h('br'), h('small', {}, earlier.length ? 'Nothing is due today, so here is a little extra practice.' : 'Nothing to review yet. Today\'s words come back tomorrow.'));
    if (!earlier.length) return [stepInfo(h('div', { class: 'bigemoji' }, '🌱'), msg)];
    return [stepInfo(msg), ...shuffle(earlier, r).slice(0, 6).map((it, j) => stepChoose(it, pool, j % 2 || isFrame(it.en) ? 'rev' : 'listen'))];
  }
  const out = [];
  if (due.length >= 6) { const ms = matchSet(due, 5, r); if (ms.length >= 4) out.push(stepMatch(ms)); }
  shuffle(due, r).forEach((it, j) => {
    if (j % 3 === 0) out.push(stepFlash(it));
    else if (j % 3 === 1) out.push(stepChoose(it, pool, isFrame(it.en) ? 'rev' : 'listen', { srs: true }));
    else out.push(isFrame(it.en) ? stepChoose(it, pool, 'rev', { srs: true }) : stepType(it, pool, { srs: true }));
  });
  return out;
}
function buildBlock(day, k, r) {
  const pool = itemsUpTo(day), its = day.items, sents = shuffle(sentencesOf(its), r), plain = its.filter(it => !isFrame(it.en));
  const out = [];
  if (k === 'review') return reviewSteps(day, r);
  if (k === 'sound') return soundSteps(day.sound, day.pairs, r);
  if (k === 'lesson') {
    if (day.grammar_rw) out.push(stepInfo(h('h2', {}, ...two('Icyo kumenya', 'Good to know')), h('div', { class: 'note' }, day.grammar_rw)));
    for (const c of chunk(its, 3)) { // learn three, then check them straight away
      c.forEach(it => out.push(stepCard(it)));
      const ms = matchSet(c, c.length, r);
      if (ms.length === c.length && c.length >= 3) out.push(stepMatch(ms)); else c.forEach(it => out.push(stepChoose(it, pool, 'read')));
    }
    shuffle(its, r).slice(0, 3).forEach(it => out.push(stepChoose(it, pool, 'rev')));
    out.push(stepDialogue(day));
    return out;
  }
  if (k === 'listen') {
    const ms = matchSet(its, 5, r); if (ms.length >= 3) out.push(stepMatch(ms));
    shuffle(its, r).slice(0, 6).forEach(it => out.push(stepChoose(it, pool, 'listen')));
    sents.slice(0, 4).forEach(s => out.push(stepBuild(s, pool, 'listen')));
    (sents.length > 4 ? sents.slice(4, 6) : sents.slice(0, 2)).forEach(s => out.push(stepDict(s)));
    shuffle(its, r).slice(0, 3).forEach(it => out.push(stepChoose(it, pool, 'rev')));
    return out;
  }
  if (k === 'speak') {
    const sh = sents.slice(0, 5);
    shuffle(plain, r).forEach(it => { if (sh.length < 5 && !sh.some(s => s.item === it)) sh.push({ en: it.en, rw: it.rw, also: it.also, item: it }); });
    sh.forEach(s => out.push(stepShadow(s)));
    out.push(stepInfo(h('h2', {}, ...two('Ikiganiro: ni wowe Benia', 'Role-play: you are Benia')),
      h('div', { class: 'note' }, "Telefoni iravuga amagambo y'undi muntu. Wowe uvuge aya Benia mu ijwi riranguruye. Niba wibagiwe, kanda “Erekana”.")));
    day.dialogue.forEach(l => out.push(stepRole(l, l.who === 'Benia')));
    return out;
  }
  if (k === 'write') {
    shuffle(plain, r).slice(0, 5).forEach(it => out.push(stepType(it, pool)));
    sents.slice(0, 2).forEach(s => out.push(stepBuild(s, pool, 'translate')));
    out.push(stepWrite(day));
    return out;
  }
  return out;
}
function startBlock(day, k) {
  const key = day.id + ':' + k;
  let seed, start = 0;
  if (S.resume && S.resume.key === key && k !== 'review') { seed = S.resume.seed; start = S.resume.i; }
  else seed = Math.floor(Math.random() * 2 ** 31);
  S.resume = k === 'review' ? null : { key, seed, i: start }; save();
  run({ steps: buildBlock(day, k, rng(seed)), key: k === 'review' ? null : key, seed, start, done: sum => {
    if (k === 'lesson') introduce(day);
    blockDone(day, k);
    summary(day, sum);
  } });
}
const stat = (v, rw, en) => h('div', { class: 'stat' }, h('b', {}, String(v)), rw, h('br'), h('small', {}, en));
const rollStats = () => document.querySelectorAll('#app .stat b').forEach(countUp);
function summary(day, sum) {
  go('summary');
  const all = !!S.done[day.id], bl = S.blocks[day.id] || {}, nextB = BLOCKS.find(b => !bl[b.k]);
  const pct = sum.n ? Math.round(sum.ok / sum.n * 100) : null, great = all || pct === null || pct >= 80;
  put(badge(all ? '🎉' : great ? '⭐' : '💪', !great),
    h('h1', { class: 'center' }, all ? "Urangije isomo ry'uyu munsi!" : great ? 'Wakoze neza!' : 'Komeza utyo!'),
    h('p', { class: 'center en2' }, all ? "You finished today's lesson!" : great ? 'Block finished. Well done!' : 'Block finished. Practice makes it easier.'),
    h('div', { class: 'stats' }, pct !== null && stat(pct + '%', 'Ibisubizo byiza', 'Correct first time'),
      stat(Math.max(1, Math.round(sum.mins)) + ' min', 'Igihe', 'Time'), stat('🔥 ' + streak(), 'Iminsi ikurikiranye', 'Day streak'),
      stat(BLOCKS.filter(b => bl[b.k]).length + '/6', 'Ibice byarangiye', 'Blocks today')),
    nextB && h('button', { class: 'btn', onclick: () => startBlock(day, nextB.k) }, nextB.ic + ' Komeza: ' + nextB.rw + ' →'),
    all && DAYS[dayIdx(day.id) + 1] && h('button', { class: 'btn', onclick: () => { S.cur = DAYS[dayIdx(day.id) + 1].id; save(); go('home'); } }, 'Umunsi ukurikira →'),
    h('button', { class: 'btn sec', onclick: () => go('home') }, 'Subira ahabanza'));
  rollStats();
  if (great) { sfxWin(); setTimeout(confetti, 250); }
}

// ===================== weekly test and gate =====================
function startTest(day) {
  const w = WEEKS.find(x => x.week === day.week), items = w.days.flatMap(d => d.items), r = rng(Date.now());
  const pick = shuffle(items, r), sents = shuffle(sentencesOf(items), r), plain = shuffle(items.filter(it => !isFrame(it.en)), r);
  const steps = shuffle([...pick.slice(0, 5).map(it => stepChoose(it, items, 'listen')), ...pick.slice(5, 10).map(it => stepChoose(it, items, 'rev')),
    ...sents.slice(0, 4).map(s => stepBuild(s, items, 'listen')), ...plain.slice(0, 4).map(it => stepType(it, items)), ...sents.slice(4, 6).map(stepDict)], r);
  const ms = matchSet(items, 5, r); if (ms.length >= 4) steps.unshift(stepMatch(ms));
  run({ steps, test: true, done: sum => {
    const score = sum.n ? Math.round(sum.ok / sum.n * 100) : 0, pass = score >= 80, prev = S.tests[day.id];
    S.tests[day.id] = Math.max(prev || 0, score); S.dates[today()] = true;
    let earned = false;
    if (pass && !(prev >= 80)) { S.freezes = Math.min(2, S.freezes + 1); earned = true; }
    if (pass && !day.gate) S.done[day.id] = S.done[day.id] || today();
    save(); go('summary');
    if (pass) { sfxWin(); setTimeout(confetti, 250); }
    put(badge(pass ? '🏆' : '💪', !pass), h('h1', { class: 'center' }, 'Amanota: ' + score + '%'),
      h('p', { class: 'center' }, pass ? 'Watsinze! Wakoze neza cyane.' : "Ukeneye 80%. Subiramo amakosa yawe, hanyuma wongere ukore ikizamini."),
      h('p', { class: 'center en2' }, pass ? 'You passed!' : 'You need 80%. Practise your mistakes, then try again.'),
      earned && h('div', { class: 'note' }, '❄️ Wabonye uburinzi bw\'umunsi umwe: nusiba umunsi, iminsi yawe ikurikiranye ntizasubira kuri zeru.', h('br'), h('small', {}, 'You earned a streak freeze.')),
      pass && day.gate ? h('button', { class: 'btn', onclick: () => gate(day) }, '🚪 Irembo · Gate →') : h('button', { class: 'btn', onclick: () => go('home') }, 'Komeza →'),
      !pass && h('button', { class: 'btn sec', onclick: practiseMistakes }, '🎯 Subiramo amakosa'));
  } });
}
function gate(day) {
  const g = day.gate; go('gate');
  put(badge('🚪', true), h('h1', { class: 'center' }, 'Irembo', h('small', {}, 'Gate')), h('p', { class: 'en2' }, 'Gate: ' + g.en), h('div', { class: 'note' }, g.rw),
    h('div', { class: 'card left new' }, h('small', {}, 'Urugero · Example'), tapWords(g.model, 'exen')), playBtns(g.model), recWidget(),
    h('button', { class: 'btn', onclick: () => { S.gates[day.id] = today(); S.done[day.id] = S.done[day.id] || today(); save(); sfxWin(); confetti(); go('home'); } }, 'Narabikoze ✓ · I did it'),
    h('button', { class: 'btn sec', onclick: () => go('home') }, 'Nzabikora nyuma · Later'));
}

// ===================== practice (any time) =====================
function mistakeItems() {
  const byEn = {}; for (const id in ITEMS) byEn[canon(ITEMS[id].en)] = ITEMS[id];
  const out = new Map();
  Object.entries(S.mistakes).filter(([, m]) => m.open !== false).sort((a, b) => b[1].n - a[1].n).forEach(([en, m]) => { const it = (m.id && ITEMS[m.id]) || byEn[canon(en)]; if (it) out.set(it.id, it); });
  return [...out.values()].slice(0, 15);
}
function practiseMistakes() {
  const its = mistakeItems(), pool = learned().concat(its);
  if (!its.length) return toast('Nta makosa ufite. Komereza aho! / No mistakes to practise.');
  run({ steps: its.flatMap((it, j) => [j % 2 || isFrame(it.en) ? stepChoose(it, pool, 'rev', { fix: true }) : stepType(it, pool, { fix: true })]),
    done: sum => { S.dates[today()] = true; save(); practiceDone(sum); } });
}
function matchGame() {
  const pool = learned(), r = Math.random;
  const steps = [0, 1, 2].map(() => matchSet(pool, 5, r)).filter(s => s.length >= 3).map(stepMatch);
  run({ steps, done: practiceDone });
}
function practiceDone(sum) {
  go('summary');
  put(badge('⭐'), h('h1', { class: 'center' }, 'Wakoze neza!'), h('p', { class: 'center en2' }, 'Practice finished.'),
    h('div', { class: 'stats' }, sum.n && stat(Math.round(sum.ok / sum.n * 100) + '%', 'Ibisubizo byiza', 'Correct'), stat(Math.max(1, Math.round(sum.mins)) + ' min', 'Igihe', 'Time')),
    h('button', { class: 'btn', onclick: () => go('practice') }, 'Imyitozo indi →'), h('button', { class: 'btn sec', onclick: () => go('home') }, 'Subira ahabanza'));
  rollStats(); sfxWin();
}

// ===================== views =====================
let INSTALL = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); INSTALL = e; if (VIEW === 'home' && !RUN) home(); });

const greet = () => new Date().getHours() < 12 ? ['Mwaramutse', 'Good morning'] : new Date().getHours() < 18 ? ['Mwiriwe', 'Good afternoon'] : ['Mwiriwe', 'Good evening'];
function streakChips() {
  const sk = streak();
  return [S.freezes > 0 && h('span', { class: 'chip ice', title: 'Streak freeze' }, '❄️ ' + S.freezes),
    h('span', { class: 'chip fire' + (sk ? '' : ' zero'), title: 'Day streak' }, h('span', { class: 'fl' }, '🔥'), String(sk))];
}
function home() {
  const day = curDay(), i = dayIdx(day.id), bl = S.blocks[day.id] || {}, nxt = DAYS[i + 1];
  const nDone = BLOCKS.filter(b => bl[b.k]).length, nextB = BLOCKS.find(b => !bl[b.k]);
  const resumeK = S.resume && S.resume.key.startsWith(day.id + ':') ? S.resume.key.split(':')[1] : null;
  const goK = resumeK || (nextB && nextB.k);
  const wd = DAYS.filter(d => d.week === day.week), wk = WEEKS.find(w => w.week === day.week);
  const [gr, gEn] = greet(), mt = Math.round(S.minutes[today()] || 0);
  const dateEn = new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const hero = h('div', { class: 'hero' },
    h('span', { class: 'lbl' }, '📅 Icyumweru ' + day.week + ' · ' + (day.test ? 'Ikizamini' : 'Umunsi ' + day.day)),
    h('div', { class: 'hrow' },
      h('div', { class: 'ht' }, h('div', { class: 't' }, day.title.rw), h('div', { class: 'en2' }, day.title.en),
        h('small', {}, 'Week ' + day.week + (day.test ? ' · Weekly test' : ' · Day ' + day.day + ' · ~90 min'))),
      day.test ? ring((S.tests[day.id] || 0) / 100, S.tests[day.id] != null ? S.tests[day.id] + '%' : '★', S.tests[day.id] != null ? 'amanota' : 'ikizamini')
        : ring(nDone / 6, nDone + '/6', nDone === 6 ? 'byarangiye' : 'ibice')),
    day.test
      ? [h('button', { class: 'btn', onclick: () => startTest(day) }, S.tests[day.id] == null ? '▶ Tangira ikizamini' : '↻ Ongera ukore ikizamini'),
         day.gate && S.tests[day.id] >= 80 && !S.done[day.id] && h('button', { class: 'btn sec', onclick: () => gate(day) }, '🚪 Irembo · Gate')]
      : goK && h('button', { class: 'btn', id: 'go', onclick: () => startBlock(day, goK) },
        '▶ ' + (resumeK ? 'Komereza aho wari ugeze' : nDone ? 'Komeza' : 'Tangira') + ': ' + BLOCKS.find(b => b.k === goK).rw),
    S.done[day.id] && (nxt ? h('button', { class: 'btn', id: 'nextday', onclick: () => { S.cur = nxt.id; save(); go('home'); } }, 'Umunsi ukurikira →')
      : h('div', { class: 'done-msg' }, '🎓 Urangije amasomo yose ari hano! Andi masomo araza vuba. Komeza gusubiramo mu Myitozo.', h('br'), h('small', {}, 'You finished all the lessons here. Keep practising until the next ones arrive.'))));
  const kids = [
    h('div', { class: 'hello' }, h('div', { class: 'av', 'aria-hidden': 'true' }, 'B'), h('div', { class: 'hi' }, h('b', {}, gr + ', Benia!'), h('small', {}, gEn + ' · ' + dateEn)), streakChips()),
    !hasTTS && h('div', { class: 'note' }, 'Iyi telefoni ntishobora gusoma amajwi. Koresha Chrome.'),
    INSTALL && h('button', { class: 'btn sec', onclick: async () => { INSTALL.prompt(); INSTALL = null; home(); } }, '📲 Shyira Icyongereza kuri telefoni · Install'),
    hero,
    h('div', { class: 'wklbl' }, h('span', {}, wk ? 'Icyumweru ' + day.week + ': ' + wk.title.rw : ''), h('span', {}, wd.filter(d => S.done[d.id]).length + '/' + wd.length)),
    h('div', { class: 'weekstrip' }, wd.map(d => { const j = dayIdx(d.id), open = unlocked(j);
      return h('button', { class: (S.done[d.id] ? 'done' : '') + (d.id === day.id ? ' cur' : '') + (open ? '' : ' lock'), 'aria-label': d.title.en,
        onclick: () => { if (!open) return toast('🔒 Banza urangize umunsi ubanza.'); S.cur = d.id; save(); go('home'); } }, S.done[d.id] && d.id !== day.id ? '✓' : d.test ? '★' : d.day); })),
    !day.test && [h('div', { class: 'sect' }, h('b', {}, "Ibice by'uyu munsi"), h('small', {}, "Today's blocks")),
      h('div', { class: 'path' }, BLOCKS.map(b => {
        const part = resumeK === b.k && !bl[b.k];
        return h('button', { class: 'blk' + (bl[b.k] ? ' done' : '') + (part ? ' part' : '') + (b.k === goK && !S.done[day.id] ? ' next' : ''), 'data-k': b.k, onclick: () => startBlock(day, b.k) },
          h('span', { class: 'ic' }, bl[b.k] ? '✓' : b.ic), h('span', { class: 't' }, b.rw, h('small', {}, b.en)),
          h('span', { class: 'm' }, bl[b.k] ? 'Byarangiye' : part ? '▶ ' + (S.resume.i + 1) : b.min + ' min'));
      }))],
    h('div', { class: 'goal' }, h('span', { class: 'gi' }, mt >= 90 ? '🏅' : '⏱️'),
      h('div', { class: 'gt' }, "Intego y'uyu munsi · Daily goal", bar(mt / 90), h('small', {}, mt + ' / 90 min'))),
  ];
  put(...kids);
  if (FROZE) { toast('❄️ Uburinzi bwarinze iminsi yawe ikurikiranye. / A streak freeze saved your streak.'); FROZE = 0; }
}
const HUES = ['#12895c', '#1a95d1', '#7b61ff', '#ff8a2a', '#e0478c', '#11a99a', '#c98a00', '#5b6cf0'];
function days() {
  const cur = curDay().id;
  put(h('h1', {}, ...two('Amasomo', 'Lessons')), ...WEEKS.map(w => {
    const wd = DAYS.filter(d => d.week === w.week), n = wd.filter(d => S.done[d.id]).length, open0 = unlocked(dayIdx(wd[0].id));
    return h('section', { class: 'wk' + (open0 ? '' : ' locked') },
      h('div', { class: 'wkban', style: '--h:' + HUES[(w.week - 1) % HUES.length] }, h('span', { class: 'wn' }, open0 ? w.week : '🔒'),
        h('div', { class: 'wt' }, 'Icyumweru ' + w.week + ': ' + w.title.rw, h('small', {}, 'Week ' + w.week + ' · ' + w.title.en), bar(n / wd.length)),
        h('span', { class: 'chip' }, n + '/' + wd.length)),
      h('div', { class: 'tl' }, wd.map(d => {
        const open = unlocked(dayIdx(d.id)), done = !!S.done[d.id], nb = BLOCKS.filter(b => (S.blocks[d.id] || {})[b.k]).length;
        return h('button', { class: 'drow' + (done ? ' done' : '') + (d.id === cur ? ' cur' : '') + (open ? '' : ' lock') + (d.test ? ' test' : ''),
          onclick: () => { if (!open) return toast('🔒 Banza urangize umunsi ubanza.'); S.cur = d.id; save(); go('home'); } },
          h('span', { class: 'dot' }, done ? '✓' : open ? (d.test ? '★' : d.day) : '🔒'),
          h('span', { class: 'dt' }, d.title.rw, h('small', {}, d.title.en), d.id === cur && h('span', { class: 'here' }, 'Uri hano · You are here')),
          d.test ? (S.tests[d.id] != null && h('span', { class: 'chip' }, S.tests[d.id] + '%')) : (nb > 0 && !done && h('span', { class: 'chip' }, nb + '/6')));
      })));
  }));
  setTimeout(() => { const c = $('.drow.cur'); if (c && VIEW === 'days') c.scrollIntoView({ block: 'center', behavior: RM() ? 'auto' : 'smooth' }); }, 300);
}
function practice() {
  const n = learned().length, mis = mistakeItems().length;
  const card = (ic, rw, en, sub, fn, dis, pc, wide) => h('button', { class: 'pcard' + (wide ? ' wide' : ''), style: '--pc:' + pc, disabled: dis, onclick: fn },
    h('span', { class: 'ic' }, ic), h('span', { class: 't' }, rw, h('small', {}, en)), sub ? h('span', { class: 'chip' }, sub) : null);
  put(h('div', { class: 'hello' }, h('div', { class: 'hi' }, h('h1', {}, ...two('Imyitozo', 'Practice'))), streakChips()),
    h('p', { class: 'en2' }, "Imyitozo y'inyongera, igihe cyose ushaka. · Extra practice, any time."),
    h('div', { class: 'grid2' },
      card('🎯', 'Amakosa yanjye', 'Fix my mistakes', mis, practiseMistakes, !mis, 'var(--bad)'),
      card('🧩', 'Huza amagambo', 'Match the pairs', null, matchGame, n < 4, 'var(--purple)'),
      card('🎧', 'Umva usubiremo', 'Listen and repeat, hands-free', null, () => go('hands'), !n, 'var(--blue)', true),
      card('📒', 'Amagambo nize', 'My phrases', n, () => go('phrases'), !n, 'var(--g)'),
      card('👂', 'Amajwi', 'Sound practice', null, () => go('sounds'), false, 'var(--orange)')),
    !n && h('p', { class: 'note' }, 'Banza urangize isomo rya mbere; amagambo wize azagaragara hano.'));
}
function phrases() {
  const all = learned();
  let f = 'all';
  const inp = h('input', { type: 'search', placeholder: '🔍 Shakisha · Search', oninput: () => draw() });
  const list = h('div');
  const chips = h('div', { class: 'chips' });
  const F = [['all', 'Byose'], ['due', 'Gusubiramo'], ['weak', 'Bigoye'], ['strong', 'Nabifashe']];
  function draw() {
    chips.replaceChildren(...F.map(([k, l]) => h('button', { class: f === k ? 'on' : '', onclick: () => { f = k; draw(); } }, l)));
    const q = inp.value.trim().toLowerCase();
    const rows = all.filter(it => {
      const c = S.cards[it.id];
      if (f === 'due' && !(c.due <= today())) return false;
      if (f === 'weak' && !(c.lapses || S.mistakes[it.en])) return false;
      if (f === 'strong' && c.s < 3) return false;
      return !q || [it.en, it.rw, ...(it.also || []), ...(it.rw_also || [])].some(t => t.toLowerCase().includes(q));
    });
    list.replaceChildren(); add(list, rows.length ? rows.map(it => h('div', { class: 'prow' },
      h('button', { class: 'mini', 'aria-label': 'Umva', onclick: () => speak(it.en) }, '🔊'),
      h('div', { class: 'pt' }, h('b', {}, it.en), h('span', { class: 'say' }, it.say), h('div', {}, it.rw),
        (it.rw_also || []).length && h('small', {}, 'Nanone: ' + it.rw_also.join(' · ')),
        (it.also || []).length && h('small', {}, 'Cyangwa: ' + it.also.join(' · ')),
        h('div', { class: 'dots', title: 'Uko wabifashe' }, [0, 1, 2, 3].map(k => h('i', { class: S.cards[it.id].s > k ? 'on' : '' })))))) : h('p', { class: 'en2' }, 'Nta na kimwe. · Nothing here.'));
  }
  put(h('h1', {}, ...two('Amagambo nize', 'My phrases')), h('p', { class: 'en2' }, all.length + ' · Utudomo twerekana uko wabifashe mu mutwe.'), inp, chips, list);
  draw();
}
function hands() {
  const ids = shuffle(learned());
  let i = 0, on = false, my = 0, lock = null;
  const rw = h('div', { class: 'rw' }), en = h('div', { class: 'en' }), stt = h('div', { class: 'st' });
  const btn = h('button', { class: 'btn', onclick: () => (on ? stop() : start()) }, '▶ Tangira');
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function start() {
    on = true; btn.textContent = '⏸ Hagarara';
    try { lock = navigator.wakeLock ? await navigator.wakeLock.request('screen') : null; } catch (e) {}
    const t = ++my;
    while (on && t === my) {
      if (i >= ids.length) i = 0;
      const it = ids[i];
      rw.textContent = it.rw; en.textContent = ''; stt.textContent = 'Bivuge mu Cyongereza… · Say it in English';
      await wait(4500); if (!on || t !== my) return;
      en.textContent = it.en; stt.textContent = '';
      await speak(it.en); await wait(1200); if (!on || t !== my) return;
      await speak(it.en, 0.7); await wait(2200);
      i++;
    }
  }
  function stop() { on = false; my++; stopAudio(); btn.textContent = '▶ Komeza'; if (lock) { lock.release().catch(() => {}); lock = null; } }
  CLEAN = stop;
  put(h('h1', {}, ...two('Umva usubiremo', 'Listen and repeat')),
    h('p', { class: 'en2' }, 'Ukabona interuro mu Kinyarwanda, ukayivuga mu Cyongereza, hanyuma ukumva igisubizo. Byiza muri bisi cyangwa uteka. · See it in Kinyarwanda, say it, then hear the English.'),
    h('div', { class: 'card hands' }, rw, en, stt), btn,
    h('button', { class: 'btn sec', onclick: () => { i++; if (on) { stop(); start(); } else { const it = ids[i % ids.length]; rw.textContent = it.rw; en.textContent = ''; } } }, '⏭ Ikindi · Next'));
}
function sounds() {
  put(h('h1', {}, ...two('Amajwi', 'Sound practice')), h('p', { class: 'en2' }, 'Hitamo ijwi ushaka kwitoza. · Pick a sound to practise.'),
    ...Object.entries(SOUNDS).map(([k, u], j) => {
      const pairs = DAYS.filter(d => d.sound === k).flatMap(d => d.pairs);
      return h('button', { class: 'pcard', style: '--pc:' + HUES[j % HUES.length], onclick: () => run({ steps: soundSteps(k, shuffle(pairs).slice(0, 6), Math.random), done: practiceDone }) },
        h('span', { class: 'ic' }, '👂'), h('span', { class: 't' }, u.title.rw, h('small', {}, u.title.en)), h('span', { class: 'chip' }, '▶'));
    }));
}
function seg(label, key, options) {
  return h('div', { class: 'set' }, h('div', { class: 'setl' }, label), h('div', { class: 'seg' }, options.map(([v, l]) =>
    h('button', { class: S.settings[key] === v ? 'on' : '', onclick: () => { S.settings[key] = v; save(); applySettings(); go(VIEW); if (key === 'rate') speak('Hello, how are you?'); } }, l))));
}
function heat() {
  const cells = [];
  for (let k = 34; k >= 0; k--) {
    const d = addDays(today(), -k), m = S.minutes[d] || 0;
    const l = S.frozen[d] ? 'lf' : m >= 60 ? 'l4' : m >= 30 ? 'l3' : m >= 10 ? 'l2' : m > 0 || S.dates[d] ? 'l1' : '';
    cells.push(h('i', { class: l + (k === 0 ? ' today' : ''), style: '--i:' + (34 - k), title: d + ': ' + Math.round(m) + ' min' }));
  }
  return h('div', {}, h('div', { class: 'heat' }, cells), h('div', { class: 'legend' }, h('span', {}, '← iminsi 35 ishize'), h('span', {}, '❄️ = uburinzi'), h('span', {}, 'uyu munsi →')));
}
function progress() {
  const mins = Object.values(S.minutes).reduce((a, b) => a + b, 0), cards = Object.values(S.cards);
  const lessons = DAYS.filter(d => !d.test), mis = Object.entries(S.mistakes).sort((a, b) => b[1].n - a[1].n).slice(0, 12);
  const vsel = h('select', { onchange: e => { S.settings.voice = e.target.value; save(); speak('Hello Benia, how are you?'); } },
    voices.length ? voices.map(v => h('option', { value: v.name, selected: voice() === v }, v.name + ' (' + v.lang + ')')) : h('option', {}, '—'));
  const mi = h('input', { type: 'text', placeholder: 'Ikosa rishya · New mistake' });
  const file = h('input', { type: 'file', accept: 'application/json', hidden: true, onchange: e => {
    const f = e.target.files[0]; if (!f) return;
    f.text().then(t => { S = loadState(JSON.parse(t)); save(); applySettings(); toast('Byagaruwe. · Backup restored.'); go('home'); }).catch(() => toast('Iyi dosiye ntikunze. · That file did not work.'));
  } });
  const journal = Object.entries(S.journal).filter(([, j]) => j.t && j.t.trim());
  const nDoneL = lessons.filter(d => S.done[d.id]).length;
  put(h('div', { class: 'hello' }, h('div', { class: 'hi' }, h('h1', {}, ...two('Aho ugeze', 'Progress'))), streakChips()),
    h('div', { class: 'lvl' }, ring(nDoneL / lessons.length, Math.round(nDoneL / lessons.length * 100) + '%', 'amasomo', 'dark'),
      h('div', { class: 'lt' }, h('b', {}, nDoneL + ' / ' + lessons.length + ' amasomo'), h('small', {}, 'Lessons finished, weeks 1–' + WEEKS.length),
        bar(nDoneL / lessons.length))),
    h('div', { class: 'stats' },
      stat('🔥 ' + streak(), 'Iminsi ikurikiranye', 'Day streak'),
      stat('🏆 ' + Object.values(S.tests).filter(t => t >= 80).length, 'Ibizamini watsinze', 'Tests passed'),
      stat(cards.length, 'Amagambo wize', 'Phrases learned'),
      stat(cards.filter(c => c.s >= STEPS.length).length, 'Ayo wafashe neza', 'Mastered'),
      stat(Math.round(mins), 'Iminota yose', 'Minutes total'),
      stat('❄️ ' + S.freezes, 'Uburinzi', 'Streak freezes')),
    h('h2', {}, ...two('Iminsi wize', 'Study calendar')), heat(),
    h('h2', {}, ...two('Ibizamini', 'Weekly tests')),
    h('div', { class: 'box tests' }, WEEKS.map(w => { const id = 'w' + pad(w.week) + 'd7', t = S.tests[id];
      return h('div', { class: 'tscore' + (t >= 80 ? ' pass' : '') }, (t >= 80 ? '🏆 ' : '') + 'Icy. ' + w.week, h('b', {}, t != null ? t + '%' : '—')); })),
    h('h2', {}, ...two('Amakosa akunze kugaruka', 'Most repeated mistakes')),
    h('div', { class: 'box' }, mis.length ? h('table', {}, mis.map(([en, m]) => h('tr', {}, h('td', {}, en, h('br'), h('small', {}, m.rw)), h('td', {}, '×' + m.n),
      h('td', {}, h('button', { class: 'mini', 'aria-label': 'Siba', onclick: () => { delete S.mistakes[en]; save(); go('progress'); } }, '🗑'))))) : 'Nta makosa arandikwa.',
      h('p', {}), mi, h('button', { class: 'btn sec', onclick: () => { if (mi.value.trim()) { mistake({ en: mi.value.trim(), rw: '' }); go('progress'); } } }, '+ Ongeraho · Add')),
    journal.length && [h('h2', {}, ...two('Ibyo wanditse', 'Her writing')), h('div', { class: 'box' }, journal.map(([id, j]) => h('div', {}, h('small', {}, id + ' · ' + j.d), h('p', {}, j.t))))],
    h('h2', {}, ...two('Igenamiterere', 'Settings')),
    h('div', { class: 'set' }, h('div', { class: 'setl' }, 'Ijwi · Voice'), vsel,
      h('button', { class: 'btn sec', onclick: () => speak('Hello Benia, how are you?') }, '🔊 Gerageza ijwi · Test'),
      !voices.length && h('div', { class: 'note' }, "Nta jwi ry'Icyongereza riri kuri iyi telefoni.", h('br'),
        h('small', {}, 'On Android: Settings → Accessibility → Text-to-speech, install "Speech Services by Google" and English voice data.'))),
    seg('Umuvuduko · Speed', 'rate', [[0.7, '0.7×'], [0.85, '0.85×'], [1, '1×']]),
    seg('Gusoma byikora · Autoplay audio', 'autoplay', [[true, 'Yego'], [false, 'Oya']]),
    seg('Amajwi y\'ibisubizo · Sound effects', 'sfx', [[true, 'Yego'], [false, 'Oya']]),
    seg('Ingano y\'inyandiko · Text size', 'size', [['s', 'A−'], ['m', 'A'], ['l', 'A+']]),
    seg('Ibara · Theme', 'theme', [['auto', 'Auto'], ['light', '☀️'], ['dark', '🌙']]),
    (quiet('listen') || quiet('speak')) && h('button', { class: 'btn sec', onclick: () => { S.quiet = {}; save(); go('progress'); } }, '🔊🎤 Garura kumva no kuvuga · Turn listening and speaking back on'),
    h('h2', {}, ...two('Kubika', 'Backup')),
    h('button', { class: 'btn sec', onclick: () => {
      const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })), download: 'icyongereza-' + today() + '.json' });
      document.body.append(a); a.click(); a.remove();
    } }, '⬇ Bika kopi · Export'),
    h('button', { class: 'btn sec', onclick: () => file.click() }, '⬆ Garura kopi · Import'), file,
    h('button', { class: 'btn ghost', onclick: () => go('check') }, 'Kugenzura Ikinyarwanda (Chris)'),
    h('button', { class: 'btn warn', onclick: () => { if (confirm('Gusiba byose? · Delete all progress?')) { S = blank(); S.onboarded = true; save(); applySettings(); go('home'); } } }, 'Siba byose · Reset'));
  rollStats();
}
function check() { // for Chris: every Kinyarwanda line that needs a native speaker's eye
  const rows = [], alts = [];
  for (const d of DAYS) {
    for (const it of d.items || []) {
      if (it.check) rows.push([it.id, it.en + (it.ex ? ' — ' + it.ex.en : ''), it.rw + (it.ex ? ' — ' + it.ex.rw : '')]);
      if ((it.rw_also || []).length) alts.push([it.id, it.en, it.rw_also.join(' · ')]);
    }
    for (const l of d.dialogue || []) if (l.check) rows.push([l.id, l.en, l.rw]);
    if (d.gate) rows.push([d.id + '-gate', d.gate.en, d.gate.rw]);
  }
  const table = r => h('table', {}, r.map(x => h('tr', {}, h('td', {}, h('small', {}, x[0]), h('br'), x[1], h('br'), h('b', {}, x[2])))));
  put(h('h1', {}, 'Kinyarwanda to check'),
    h('p', { class: 'en2' }, rows.length + ' lines are flagged as uncertain. Fix them in lessons/week-NN.json and remove "check": true. Sound explanations are in lessons/sounds.json and grammar notes in grammar_rw.'),
    table(rows), h('h2', {}, 'Other meanings (rw_also): ' + alts.length),
    h('p', { class: 'en2' }, 'These extra Kinyarwanda meanings are shown on the cards and stop the app from marking a right answer as wrong. Please check them all.'), table(alts));
}
function onboarding(step = 0) {
  VIEW = 'onb'; $('#nav').hidden = true;
  const next = () => onboarding(step + 1);
  const big = e => h('div', { class: 'big' }, h('span', {}, e));
  const tip = (i, t) => h('div', { class: 'box' }, h('span', { class: 'bi' }, i), h('span', {}, t));
  const screens = [
    () => [big('👋'), h('h1', { class: 'center' }, 'Murakaza neza, Benia!'),
      h('p', {}, 'Iyi porogaramu izakwigisha Icyongereza buri munsi. Buri munsi ufite ibice 6 (iminota 90 yose hamwe). Kanda “Komeza” ukore igice gikurikira.'),
      h('p', { class: 'en2' }, 'Welcome! Six short blocks a day, about 90 minutes. Tap “Continue” and the app tells you what is next.'), h('button', { class: 'btn', onclick: next }, 'Komeza →')],
    () => { const help = h('div', { class: 'note', hidden: true }, 'Fungura ijwi rya telefoni. Niba bikomeje, koresha Chrome, cyangwa ushyiremo “Speech Services by Google” muri Settings → Accessibility → Text-to-speech.');
      return [big('🔊'), h('h1', { class: 'center' }, 'Reka turebe ijwi'), h('p', { class: 'en2 center' }, 'Sound check'),
        h('button', { class: 'btn sec', onclick: () => speak('Hello Benia! Welcome to English.') }, '🔊 Kanda wumve'),
        h('div', { class: 'row' }, h('button', { class: 'btn warn', onclick: () => { help.hidden = false; } }, '✗ Sinumvise'), h('button', { class: 'btn', onclick: next }, '✓ Numvise')), help]; },
    () => [big('🎤'), h('h1', { class: 'center' }, 'Reka turebe mikoro'), h('p', { class: 'en2 center' }, 'Microphone check'),
      SR ? [h('p', {}, 'Kanda 🎤 hanyuma uvuge: “Hello”. Telefoni izakubwira niba yakumvise.'), sayWidget(['hello'])]
        : h('div', { class: 'note' }, 'Iyi telefoni ntishobora kumva ijwi ryawe. Ushobora kwifata amajwi ukiyumva.'),
      h('button', { class: 'btn', onclick: next }, 'Komeza →')],
    () => [big('💡'), h('h1', { class: 'center' }, 'Ibyo kumenya'),
      tip('←', 'Subira ku mwitozo ubanza.'), tip('✕', 'Iyo ufunze, aho wari ugeze harabikwa.'),
      tip('👆', 'Kanda ku ijambo ryose uryumve.'), tip('🔇', 'Uri muri bisi? Kanda “Sinshobora kumva ubu”.'),
      tip('🔥', 'Ibisubizo byinshi bikurikiranye ni byo bikongerera umuriro!'),
      tip('❄️', 'Gutsinda ikizamini cy\'icyumweru biguha uburinzi: nusiba umunsi, iminsi yawe ikurikiranye ntisibangana.'),
      h('button', { class: 'btn', onclick: () => { S.onboarded = true; save(); go('home'); } }, '🚀 Tangira')]
  ];
  put(h('div', { class: 'steps', 'aria-hidden': 'true' }, screens.map((x, k) => h('i', { class: k === step ? 'on' : '' }))), ...screens[step]().flat());
  window.scrollTo(0, 0);
}
const VIEWS = { home, days, practice, progress, phrases, hands, sounds, check, summary: () => {}, gate: () => {} };

// ===================== start =====================
document.querySelectorAll('#nav button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
loadCourse().then(() => { applyFreeze(); if (S.onboarded) go('home'); else onboarding(); }).catch(() => {
  put(h('div', { class: 'note' }, 'Amasomo ntiyabonetse. Reba interineti, hanyuma wongere ufungure.', h('br'), h('small', {}, 'Could not load the lessons. Check the connection and reload.')));
});
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
