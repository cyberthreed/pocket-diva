// ୨୧ pocket diva ୨୧  a Y2K flip phone. every screen is an "app" with render() + key(k); the phone is the state machine.
'use strict';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem('pocketdiva:' + k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem('pocketdiva:' + k, JSON.stringify(v)); } catch {} } };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = a => a[Math.floor(Math.random() * a.length)];

// ---------- sound (off until you turn it on) ----------
let AC = null, soundOn = store.get('sound', false);
const ctx = () => (AC = AC || new AudioContext());
function tone(freq, dur, when = 0, type = 'square', vol = .06, dest) {
  if (!soundOn || !freq) return;
  try { const a = ctx(), t = a.currentTime + when, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol, t + dur * .85); g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g).connect(dest || a.destination); o.start(t); o.stop(t + dur + .02); } catch {}
}
const beep = () => tone(1320, .035, 0, 'square', .03);
function paintSound() { $('soundBtn').textContent = soundOn ? '🔊 sound on' : '🔇 sound off'; $('soundBtn').setAttribute('aria-pressed', soundOn); }
$('soundBtn').onclick = () => { soundOn = !soundOn; store.set('sound', soundOn); paintSound(); if (soundOn) beep(); if (S.app === 'settings') draw(); };

// ---------- ringtones: Nokia-style notes ----------
// a note is { d: 1|2|4|8|16|32, n: 'c'..'b' or '-', s: sharp?, o: 4|5|6 }
const SEMI = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const freqOf = x => x.n === '-' ? 0 : 440 * Math.pow(2, ((x.o + 1) * 12 + SEMI[x.n] + (x.s ? 1 : 0) - 69) / 12);
const label = x => x.n === '-' ? `${x.d}-` : `${x.d}${x.n.toUpperCase()}${x.s ? '#' : ''}${x.o}`;
const parseTune = str => str.trim().split(/\s+/).map(t => { const m = t.match(/^(\d+)([a-g-])(#?)(\d?)$/i); return m && { d: +m[1], n: m[2].toLowerCase(), s: !!m[3], o: +(m[4] || 5) }; }).filter(Boolean);
const PRESETS = [
  { name: 'bubblegum bling', notes: parseTune('8e6 8e6 8- 8e6 8- 8c6 8e6 8- 4g6 4- 4g5 4-') },
  { name: "meow-zart (by byte)", notes: parseTune('8g5 8e5 8g5 8e5 8c6 4b5 8a5 8g5 8- 8f5 8a5 4g5 4-') },
  { name: 'flip phone classic', notes: parseTune('16e6 16d6 8f#5 8g#5 16c#6 16b5 8d5 8e5 16b5 16a5 8c#5 8e5 2a5') },
];
let playing = null;
function playTune(notes, { bpm = 150, onStep } = {}) {
  stopTune(); let t = 0; const timers = []; let bus = null;
  if (soundOn) try { bus = ctx().createGain(); bus.connect(ctx().destination); } catch {}
  notes.forEach((x, i) => {
    const dur = (4 / x.d) * 60 / bpm;
    tone(freqOf(x), dur * .9, t, 'square', .06, bus);
    timers.push(setTimeout(() => onStep?.(i, x), t * 1000));
    t += dur;
  });
  timers.push(setTimeout(() => { playing = null; onStep?.(-1); }, t * 1000 + 30));
  playing = { stop: () => { timers.forEach(clearTimeout); try { bus?.disconnect(); } catch {} onStep?.(-1); } };
}
function stopTune() { if (playing) { const p = playing; playing = null; p.stop(); } }
const myTunes = () => store.get('tunes', []);
const ringtone = () => { const r = store.get('ringtone', 'p0'); return r[0] === 'p' ? PRESETS[+r.slice(1)] || PRESETS[0] : myTunes()[+r.slice(1)] || PRESETS[0]; };

// ---------- byte's texts ----------
// each beat: byte sends some lines, you pick a reply, byte answers. the next beat arrives a little later.
const SCRIPT = [
  { from: ['ur portfolio is giving', 'who made it', 'oh u did 💅'], replies: [['ty bestie 🥺', 'humble. love that for u'], ['i know 😌', 'the confidence. iconic.']] },
  { from: ['ok so i bet ur bad at snake', 'the gloss one. in ur menu'], replies: [['bet 🐍', '10 glosses or ur buying me treats'], ['rude', 'i say what i see']] },
  { from: ['ur ringtone is a crime', 'compose a better one. tunes app. now'], replies: [['on it 🎶', 'i expect a banger'], ['make me', "i literally can't. i have paws"]] },
  { from: ['i knocked ur phone charm off the desk', 'on purpose'], replies: [['WHY', 'gravity is my passion'], ['ok queen', 'finally someone gets it']] },
  { from: ['ur wallpaper is so plain', 'put stickers on it', 'i want a cat sticker in particular. for no reason'], replies: [['which cat 👀', 'there is only one cat'], ['no', 'fine. be boring']] },
  { from: ['be honest', 'am i the main character'], replies: [['obviously', 'correct answer. u may live'], ['no its me', 'we can both be main. i allow it']] },
  { from: ['who is texting at 3am', "oh. it's me. i am the 3am text"], replies: [['go to sleep', "cats don't sleep we just reboot"], ['same tbh', 'night owls unite 🦉']] },
  { from: ["ok that's all my opinions for now", 'ur doing amazing. text me never ♡', 'jk text me whenever'], replies: [['♡', '♡'], ['🐈‍⬛', '🐈‍⬛']] },
];
const T = {
  get log() { return store.get('log', []); }, set log(v) { store.set('log', v); },
  get beat() { return store.get('beat', 0); }, set beat(v) { store.set('beat', v); },     // which beat is next to arrive
  get waiting() { return store.get('waiting', false); }, set waiting(v) { store.set('waiting', v); }, // byte asked, you haven't answered
  get unread() { return store.get('unread', 0); }, set unread(v) { store.set('unread', v); paintUnread(); },
  typing: false, nextAt: Date.now() + 2500,
};
function deliver() {
  const b = SCRIPT[T.beat]; if (!b || T.waiting || T.typing) return;
  T.log = [...T.log, ...b.from.map(text => ({ who: 'them', text }))]; T.waiting = true; T.unread = T.unread + 1;
  ring();
  if (S.app === 'thread') { T.unread = 0; draw(); }
}
function answer(i) {
  const b = SCRIPT[T.beat]; if (!b || !T.waiting) return;
  const [mine, theirs] = b.replies[i];
  T.log = [...T.log, { who: 'me', text: mine }]; T.waiting = false; T.beat = T.beat + 1; T.typing = true; T.nextAt = Infinity; draw();
  setTimeout(() => { T.typing = false; T.log = [...T.log, { who: 'them', text: theirs }]; T.nextAt = Date.now() + 22000 + Math.random() * 14000; if (S.app === 'thread') draw(); beep(); }, reduced ? 200 : 1300);
}
function ring() {
  if (store.get('vibrate', true) && !reduced) { const p = $('phone'); p.classList.remove('buzz'); void p.offsetWidth; p.classList.add('buzz'); }
  if (soundOn) playTune(ringtone().notes.slice(0, 10));
}
setInterval(() => { if (!document.hidden && !T.waiting && T.beat < SCRIPT.length && Date.now() > T.nextAt) deliver(); }, 1000);

// ---------- the phone: a tiny state machine ----------
const S = { open: false, app: 'home', stack: [], sel: 0 };
function go(app, extra = {}) { stopTune(); S.stack.push({ app: S.app, sel: S.sel }); Object.assign(S, { app, sel: 0 }, extra); APPS[app].enter?.(); draw(); }
function back() {
  stopTune(); APPS[S.app].leave?.();
  if (!S.stack.length) { flip(false); return; }
  const p = S.stack.pop(); S.app = p.app; S.sel = p.sel; draw();
}
function draw() {
  const a = APPS[S.app]; $('view').innerHTML = a.render();
  const [l, r] = a.softs?.() || ['select', 'back']; $('soft1').textContent = l; $('soft2').textContent = r;
  a.after?.();
}
function key(k) {
  if (!S.open) { if (k === 'ok' || k === 'soft1') flip(true); return; }
  beep(); const a = APPS[S.app];
  if (a.key?.(k) === true) return;
  if (k === 'back') back();
}
function flip(open, quiet) {
  S.open = open; const p = $('phone'); p.classList.toggle('open', open); p.classList.toggle('closed', !open);
  $('topHalf').inert = !open; $('bottomHalf').inert = !open; $('lidFront').inert = open;
  if (open) { S.stack = []; S.app = 'home'; S.sel = 0; draw(); setTimeout(() => $('screen').focus(), 50); tone(880, .05); tone(1320, .08, .06); }
  else { stopTune(); APPS[S.app].leave?.(); if (!quiet) { tone(660, .06); $('lidFront').focus(); } }
  paintUnread();
}
function paintUnread() {
  const n = T.unread; $('miniNote').textContent = n ? `${n} new text${n > 1 ? 's' : ''} 💌` : 'no new texts';
  const b = document.querySelector('.app[data-app="texts"] .badge'); if (b) b.textContent = n || '';
}
const listKey = (k, len) => { if (k === 'up') { S.sel = (S.sel - 1 + len) % len; draw(); return true; } if (k === 'down') { S.sel = (S.sel + 1) % len; draw(); return true; } return false; };

// ---------- wallpaper ----------
const STICKERS = ['💋', '🐈‍⬛', '💅', '✦', '♡', '🦋', '🍒', '⭐', '💄', '👑', '🌸', '💿', '📼', '🎀', '🫧'];
const WP = { get: () => store.get('wallpaper', { bg: 1, stk: [] }), set: v => store.set('wallpaper', v) };
const wpHtml = (w, sel = -1) => `<div class="wp wp-${w.bg}">${w.stk.map((s, i) => `<span class="stk ${i === sel ? 'sel' : ''}" data-i="${i}" style="left:${s.x}%;top:${s.y}%">${esc(s.e)}</span>`).join('')}</div>`;

// ---------- the apps ----------
const HOME = [
  { id: 'texts', icon: '💌', name: 'texts' }, { id: 'tunes', icon: '🎶', name: 'tunes' }, { id: 'wallpaper', icon: '🎀', name: 'wallpaper' },
  { id: 'snake', icon: '💄', name: 'gloss snake' }, { id: 'settings', icon: '⚙️', name: 'settings' }, { id: 'about', icon: '✦', name: 'about' },
];
const APPS = {
  home: {
    render: () => `${wpHtml(WP.get())}<div class="home">${HOME.map((h, i) => `<div class="app ${i === S.sel ? 'on' : ''}" data-app="${h.id}" data-i="${i}"><span>${h.icon}</span><small>${h.name}</small>${h.id === 'texts' ? `<em class="badge">${T.unread || ''}</em>` : ''}</div>`).join('')}</div>`,
    softs: () => ['open', 'shut'],
    key(k) {
      const c = 3;
      if (k === 'left') S.sel = (S.sel + HOME.length - 1) % HOME.length; else if (k === 'right') S.sel = (S.sel + 1) % HOME.length;
      else if (k === 'up') S.sel = (S.sel - c + HOME.length) % HOME.length; else if (k === 'down') S.sel = (S.sel + c) % HOME.length;
      else if (k === 'ok' || k === 'soft1') { go(HOME[S.sel].id === 'texts' ? 'texts' : HOME[S.sel].id); return true; }
      else if (/^[1-6]$/.test(k)) { go(HOME[+k - 1].id); return true; }
      else return false;
      draw(); return true;
    },
    after() { document.querySelectorAll('.home .app').forEach(el => el.onclick = () => { S.sel = +el.dataset.i; go(HOME[S.sel].id); }); },
  },

  texts: {
    rows: () => [
      { name: 'byte 🐈‍⬛', note: T.unread ? `${T.unread} new` : 'cat', dot: T.unread > 0, open: () => go('thread') },
      { name: 'cy ✦', note: 'busy', open: () => go('note', { note: ['cy is busy building an OS rn', 'leave a message after the ✦'] }) },
      { name: 'ur ex', note: 'blocked', open: () => go('note', { note: ['this number is blocked', 'as it should be 🚫'] }) },
    ],
    render() { return `<div class="toptitle"><span>texts</span><span>💌</span></div><ul class="list">${this.rows().map((r, i) => `<li class="${i === S.sel ? 'on' : ''}" data-i="${i}">${r.dot ? '<i class="dot"></i>' : ''}${esc(r.name)}<small>${esc(r.note)}</small></li>`).join('')}</ul>`; },
    key(k) { const rows = this.rows(); if (listKey(k, rows.length)) return true; if (k === 'ok' || k === 'soft1') { rows[S.sel].open(); return true; } },
    after() { document.querySelectorAll('.list li').forEach(li => li.onclick = () => { S.sel = +li.dataset.i; this.rows()[S.sel].open(); }); },
  },

  note: {
    render: () => `<div class="over" style="position:static;height:100%">${S.note.map(l => `<span>${esc(l)}</span>`).join('')}</div>`,
    softs: () => ['', 'back'],
  },

  thread: {
    enter() { T.unread = 0; S.sel = 0; },
    render() {
      const log = T.log, b = SCRIPT[T.beat];
      const msgs = log.map(m => `<div class="msg ${m.who}">${esc(m.text)}</div>`).join('') + (T.typing ? '<div class="msg them typing">byte is typing</div>' : '');
      const reps = T.waiting && b ? `<div class="replies">${b.replies.map((r, i) => `<button class="${i === S.sel ? 'on' : ''}" data-i="${i}">↳ ${esc(r[0])}</button>`).join('')}</div>`
        : (!log.length ? '<div class="msg them typing">waiting for byte</div>' : '');
      return `<div class="thread" id="thread">${msgs}${reps}</div>`;
    },
    softs: () => [T.waiting ? 'send' : '', 'back'],
    key(k) {
      if (!T.waiting) return false;
      if (listKey(k, 2)) return true;
      if (k === 'ok' || k === 'soft1' || k === '1' || k === '2') { answer(/^[12]$/.test(k) ? +k - 1 : S.sel); return true; }
    },
    after() { const t = $('thread'); if (t) t.scrollTop = t.scrollHeight; document.querySelectorAll('.replies button').forEach(b => b.onclick = () => answer(+b.dataset.i)); },
  },

  tunes: {
    rows() {
      const mine = myTunes().map((t, i) => ({ ...t, id: 'm' + i, mine: true }));
      return [{ name: '+ compose new', compose: true }, ...mine, ...PRESETS.map((t, i) => ({ ...t, id: 'p' + i }))];
    },
    render() {
      const r = store.get('ringtone', 'p0');
      return `<div class="toptitle"><span>tunes</span><span>🎶</span></div><ul class="list">${this.rows().map((t, i) => `<li class="${i === S.sel ? 'on' : ''}" data-i="${i}">${t.compose ? '' : '♪'} ${esc(t.name)}<small>${t.id === r ? '🔔 ringtone' : t.mine ? 'mine' : ''}</small></li>`).join('')}</ul>`;
    },
    key(k) {
      const rows = this.rows(); if (listKey(k, rows.length)) return true;
      if (k === 'ok' || k === 'soft1') { const t = rows[S.sel]; t.compose ? go('compose', { edit: -1, notes: [] }) : go('tune', { tune: t }); return true; }
    },
    after() { document.querySelectorAll('.list li').forEach(li => li.onclick = () => { S.sel = +li.dataset.i; this.key('ok'); }); },
  },

  tune: {
    opts() { const t = S.tune; return ['▶ play', '🔔 set as ringtone', ...(t.mine ? ['✎ edit', '🗑 delete'] : [])]; },
    render() { return `<div class="toptitle"><span>${esc(S.tune.name)}</span><span>${S.tune.notes.length} notes</span></div><ul class="list">${this.opts().map((o, i) => `<li class="${i === S.sel ? 'on' : ''}" data-i="${i}">${o}</li>`).join('')}</ul>${soundOn ? '' : '<p class="legend" style="padding:6px">sound is off. turn it on up top ↗ to hear it</p>'}`; },
    key(k) {
      const o = this.opts(); if (listKey(k, o.length)) return true;
      if (k !== 'ok' && k !== 'soft1') return false;
      const t = S.tune, choice = o[S.sel];
      if (choice.includes('play')) playTune(t.notes);
      else if (choice.includes('ringtone')) { store.set('ringtone', t.id); S.sel = 0; back(); }
      else if (choice.includes('edit')) go('compose', { edit: +t.id.slice(1), notes: t.notes.map(x => ({ ...x })) });
      else if (choice.includes('delete')) { const all = myTunes(); all.splice(+t.id.slice(1), 1); store.set('tunes', all); if (store.get('ringtone') === t.id) store.set('ringtone', 'p0'); back(); }
      return true;
    },
    after() { document.querySelectorAll('.list li').forEach(li => li.onclick = () => { S.sel = +li.dataset.i; this.key('ok'); }); },
  },

  compose: {
    render() {
      const n = S.notes;
      return `<div class="comp"><div class="notes" id="notes">${n.map((x, i) => `<span data-i="${i}">${label(x)}</span>`).join(' ')} <span class="cur">▌</span></div>
        <div class="eq" id="eq">${'<i></i>'.repeat(16)}</div>
        <div class="legend">1-7 C-B · 0 rest · 8/9 shorter/longer · * octave · # sharp · ok play · back delete</div></div>`;
    },
    softs: () => ['save', 'del'],
    key(k) {
      const n = S.notes, last = n[n.length - 1];
      if (/^[1-7]$/.test(k) && n.length < 48) { n.push({ d: last?.d || 4, n: 'cdefgab'[+k - 1], s: false, o: last && last.n !== '-' ? last.o : 5 }); tone(freqOf(n[n.length - 1]), .15); }
      else if (k === '0' && n.length < 48) n.push({ d: last?.d || 4, n: '-', s: false, o: 5 });
      else if (k === '8' && last) last.d = Math.min(32, last.d * 2);
      else if (k === '9' && last) last.d = Math.max(1, last.d / 2);
      else if (k === '*' && last && last.n !== '-') { last.o = last.o >= 6 ? 4 : last.o + 1; tone(freqOf(last), .12); }
      else if (k === '#' && last && last.n !== '-' && !'eb'.includes(last.n)) { last.s = !last.s; tone(freqOf(last), .12); }
      else if (k === 'back') { if (!n.length) return false; n.pop(); }
      else if (k === 'ok') { if (playing) stopTune(); else if (n.length) playTune(n, { onStep: i => this.step(i) }); return true; }
      else if (k === 'soft1') {
        if (!n.length) return true;
        const all = myTunes(), name = S.edit >= 0 ? all[S.edit].name : `my tune ${all.length + 1}`;
        if (S.edit >= 0) all[S.edit] = { name, notes: n }; else { if (all.length >= 5) all.shift(); all.push({ name, notes: n }); }
        store.set('tunes', all); stopTune(); S.stack = S.stack.slice(0, 1); S.app = 'tunes'; S.sel = 0; draw(); return true;
      } else return false;
      draw(); return true;
    },
    step(i) {
      document.querySelectorAll('#notes span[data-i]').forEach(s => s.innerHTML = +s.dataset.i === i ? `<b>${s.textContent}</b>` : s.textContent);
      document.querySelectorAll('#eq i').forEach(b => b.style.height = i < 0 ? '2px' : 2 + Math.random() * 14 + 'px');
    },
    after() { const n = $('notes'); n.scrollTop = n.scrollHeight; },
  },

  wallpaper: {
    enter() { S.w = WP.get(); S.picked = -1; S.picker = false; S.psel = 0; },
    leave() { WP.set(S.w); },
    render() {
      const pk = S.picker ? `<div class="picker" role="listbox" aria-label="stickers">${STICKERS.map((e, i) => `<button class="${i === S.psel ? 'on' : ''}" data-e="${i}" role="option" aria-selected="${i === S.psel}">${e}</button>`).join('')}</div>` : '';
      const tip = S.picked >= 0 ? '←↑↓→ move · * remove · ok done' : `◀▶ background · ok sticker · ${S.w.stk.length}/20`;
      return `<div class="wped" id="wped">${wpHtml(S.w, S.picked)}${pk}<div class="tools">${tip}</div></div>`;
    },
    softs: () => S.picker ? ['place', 'close'] : S.picked >= 0 ? ['done', 'save'] : ['sticker', 'save'],
    key(k) {
      if (S.picker) {
        if (k === 'left' || k === 'up') S.psel = (S.psel - (k === 'up' ? 5 : 1) + STICKERS.length) % STICKERS.length;
        else if (k === 'right' || k === 'down') S.psel = (S.psel + (k === 'down' ? 5 : 1)) % STICKERS.length;
        else if (k === 'ok' || k === 'soft1') this.place(S.psel);
        else if (k === 'back') S.picker = false; else return true;
        draw(); return true;
      }
      if (S.picked >= 0) {
        const s = S.w.stk[S.picked], step = 4;
        if (k === 'left') s.x = clamp(s.x - step, 4, 96); else if (k === 'right') s.x = clamp(s.x + step, 4, 96);
        else if (k === 'up') s.y = clamp(s.y - step, 6, 92); else if (k === 'down') s.y = clamp(s.y + step, 6, 92);
        else if (k === '*') { S.w.stk.splice(S.picked, 1); S.picked = -1; }
        else if (k === 'ok' || k === 'soft1') S.picked = -1;
        else if (k === 'back') { S.picked = -1; WP.set(S.w); }
        else return true;
        draw(); return true;
      }
      if (k === 'left' || k === 'right') { S.w.bg = (S.w.bg + (k === 'left' ? 6 : 1)) % 7; draw(); return true; }
      if (k === 'ok' || k === 'soft1') { if (S.w.stk.length < 20) { S.picker = true; draw(); } return true; }
      return false;
    },
    place(i) { S.w.stk.push({ e: STICKERS[i], x: 50, y: 48 }); S.picked = S.w.stk.length - 1; S.picker = false; },
    after() {
      const box = $('wped'); if (!box) return;
      box.querySelectorAll('.picker button').forEach(b => b.onclick = e => { e.stopPropagation(); this.place(+b.dataset.e); draw(); });
      box.querySelectorAll('.stk').forEach(el => el.onpointerdown = e => {
        e.preventDefault(); const i = +el.dataset.i, r = box.getBoundingClientRect(); S.picked = i; el.setPointerCapture(e.pointerId);
        el.classList.add('sel');
        el.onpointermove = ev => { const s = S.w.stk[i]; s.x = clamp((ev.clientX - r.left) / r.width * 100, 4, 96); s.y = clamp((ev.clientY - r.top) / r.height * 100, 6, 92); el.style.left = s.x + '%'; el.style.top = s.y + '%'; };
        el.onpointerup = () => { el.onpointermove = null; WP.set(S.w); draw(); };
      });
    },
  },

  snake: {
    enter() { this.reset(); },
    leave() { clearInterval(this.timer); },
    reset() { clearInterval(this.timer); Object.assign(this, { W: 17, H: 12, body: [[5, 6], [4, 6], [3, 6]], dir: [1, 0], next: [1, 0], gloss: null, score: 0, dead: false, paused: true, speed: 170 }); this.drop(); },
    drop() { let g; do g = [Math.floor(Math.random() * this.W), Math.floor(Math.random() * this.H)]; while (this.body.some(b => b[0] === g[0] && b[1] === g[1])); this.gloss = g; this.hue = pick(['#ff4fb8', '#ff2b6a', '#c13cff', '#ff8a3d']); },
    render() {
      const best = store.get('best', 0);
      const over = this.dead ? `<div class="over"><b>u got ${this.score} gloss${this.score === 1 ? '' : 'es'}</b><span>${esc(this.quip())}</span><span>best: ${best}</span><span>ok to play again</span></div>`
        : this.paused ? `<div class="over" style="background:#dff7c9cc"><b>gloss snake</b><span>collect the lip glosses 💄</span><span>arrows or 2 4 6 8</span><span>ok to start · best ${best}</span></div>` : '';
      return `<div class="snake"><canvas id="snk" width="${this.W * 12}" height="${this.H * 12}" aria-label="snake game, score ${this.score}"></canvas>${over}</div>`;
    },
    softs() { return [this.dead ? 'again' : this.paused ? 'play' : 'pause', 'back']; },
    quip() { const s = this.score; return s >= 20 ? 'byte owes u treats now. legally.' : s >= 10 ? 'ok fine ur good. byte is shook' : s >= 5 ? 'mid. byte expected more' : 'byte watched that. byte is concerned'; },
    key(k) {
      const d = { up: [0, -1], '2': [0, -1], down: [0, 1], '8': [0, 1], left: [-1, 0], '4': [-1, 0], right: [1, 0], '6': [1, 0] }[k];
      if (d) { if (this.paused && !this.dead) this.start(); if (d[0] !== -this.dir[0] || d[1] !== -this.dir[1]) this.next = d; return true; }
      if (k === 'ok' || k === 'soft1' || k === '5') { if (this.dead) { this.reset(); this.start(); } else if (this.paused) this.start(); else { this.paused = true; clearInterval(this.timer); draw(); } return true; }
      if (k === 'back') { clearInterval(this.timer); return false; }
      return true;
    },
    start() { this.paused = false; this.dead = false; draw(); clearInterval(this.timer); this.timer = setInterval(() => this.tick(), reduced ? Math.max(this.speed, 200) : this.speed); },
    tick() {
      this.dir = this.next; const h = this.body[0], n = [h[0] + this.dir[0], h[1] + this.dir[1]];
      if (n[0] < 0 || n[1] < 0 || n[0] >= this.W || n[1] >= this.H || this.body.some(b => b[0] === n[0] && b[1] === n[1])) {
        clearInterval(this.timer); this.dead = true; if (this.score > store.get('best', 0)) store.set('best', this.score);
        tone(330, .12); tone(220, .2, .12); draw(); return;
      }
      this.body.unshift(n);
      if (n[0] === this.gloss[0] && n[1] === this.gloss[1]) {
        this.score++; tone(1047, .05); tone(1568, .07, .05); this.drop();
        if (this.score % 4 === 0 && this.speed > 80) { this.speed -= 15; clearInterval(this.timer); this.timer = setInterval(() => this.tick(), this.speed); }
      } else this.body.pop();
      this.paint();
    },
    paint() {
      const c = $('snk'); if (!c) return; const g = c.getContext('2d'), s = 12;
      g.fillStyle = '#cfeab6'; g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = '#c3e0a8'; for (let x = 0; x < this.W; x++) for (let y = 0; y < this.H; y++) if ((x + y) % 2) g.fillRect(x * s, y * s, s, s);
      // the lip gloss: chrome cap + tube
      const [gx, gy] = this.gloss; const px = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(gx * s + x, gy * s + y, w, h); };
      px(4, 0, 4, 4, '#1d2a12'); px(5, 1, 2, 2, '#e9e2f2'); px(3, 4, 6, 8, '#1d2a12'); px(4, 5, 4, 6, this.hue); px(4, 5, 1, 5, '#ffffffaa');
      // the snake: a string of pearls with a little face
      this.body.forEach(([x, y], i) => {
        g.fillStyle = '#1d2a12'; g.fillRect(x * s + 1, y * s + 1, s - 2, s - 2);
        g.fillStyle = i === 0 ? '#ff7ad9' : i % 2 ? '#fff3e8' : '#ffc2ee'; g.fillRect(x * s + 2, y * s + 2, s - 4, s - 4);
        g.fillStyle = '#ffffffcc'; g.fillRect(x * s + 3, y * s + 3, 2, 2);
      });
      const [hx, hy] = this.body[0]; g.fillStyle = '#1d2a12'; g.fillRect(hx * s + 3, hy * s + 4, 2, 2); g.fillRect(hx * s + 7, hy * s + 4, 2, 2);
    },
    after() { this.paint(); },
  },

  settings: {
    rows: () => [
      { name: `sound: ${soundOn ? 'on' : 'off'}`, act: () => $('soundBtn').click() },
      { name: `vibrate: ${store.get('vibrate', true) ? 'on' : 'off'}`, act: () => { store.set('vibrate', !store.get('vibrate', true)); draw(); } },
      { name: 'test the ringtone', act: () => ring() },
      { name: 'reset the whole phone', act: () => go('confirm') },
    ],
    render() { return `<div class="toptitle"><span>settings</span><span>⚙️</span></div><ul class="list">${this.rows().map((r, i) => `<li class="${i === S.sel ? 'on' : ''}" data-i="${i}">${esc(r.name)}</li>`).join('')}</ul>`; },
    key(k) { const r = this.rows(); if (listKey(k, r.length)) return true; if (k === 'ok' || k === 'soft1') { r[S.sel].act(); return true; } },
    after() { document.querySelectorAll('.list li').forEach(li => li.onclick = () => { S.sel = +li.dataset.i; this.rows()[S.sel].act(); }); },
  },

  confirm: {
    render: () => '<div class="over" style="position:static;height:100%"><b>reset?</b><span>texts, tunes, wallpaper and your snake score all go away</span><span>ok = reset · back = nope</span></div>',
    softs: () => ['reset', 'nope'],
    key(k) { if (k === 'ok' || k === 'soft1') { Object.keys(localStorage).filter(x => x.startsWith('pocketdiva:') && x !== 'pocketdiva:sound').forEach(x => localStorage.removeItem(x)); T.nextAt = Date.now() + 2500; paintUnread(); S.stack = []; S.app = 'home'; S.sel = 0; draw(); return true; } },
  },

  about: {
    render: () => '<div class="over" style="position:static;height:100%"><b>pocket diva</b><span>v1.0 · made by cyber</span><span>made of pixels, gloss & attitude</span><span>✦ cyberthreed.github.io ✦</span></div>',
    softs: () => ['', 'back'],
  },
};

// ---------- the keypad ----------
const KEYS = [['1', ''], ['2', 'abc'], ['3', 'def'], ['4', 'ghi'], ['5', 'jkl'], ['6', 'mno'], ['7', 'pqrs'], ['8', 'tuv'], ['9', 'wxyz'], ['*', '♪'], ['0', '␣'], ['#', '♯']];
$('keys').innerHTML = KEYS.map(([k, s]) => `<button data-k="${k}" aria-label="key ${k}">${k}<small>${s}</small></button>`).join('');
document.querySelector('.phone').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { key(b.dataset.k); $('screen').focus(); } });
$('lidFront').onclick = () => flip(true);
const MAP = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Enter: 'ok', Escape: 'back', Backspace: 'back' };
addEventListener('keydown', e => {
  if (e.target.closest('input, textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === ' ' && !S.open) { e.preventDefault(); flip(true); return; }
  const k = MAP[e.key] || (/^[0-9*#]$/.test(e.key) ? e.key : null);
  if (!k || !S.open) return;
  if (e.target === $('soundBtn') && k === 'ok') return;
  e.preventDefault(); key(k);
  const b = document.querySelector(`.phone [data-k="${CSS.escape(k)}"]`); if (b) { b.classList.add('press'); setTimeout(() => b.classList.remove('press'), 110); }
});

// ---------- the clock ----------
function tick() { const d = new Date(), t = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M/i, ''); $('clock').textContent = t; $('miniTime').textContent = t; }
tick(); setInterval(tick, 15000);
paintSound(); flip(false, true); paintUnread();
