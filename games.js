// 2-player games inside a chat room. Load AFTER supabase/htm and BEFORE app.js.
(() => {
const h = htm.bind(React.createElement), {useState, useEffect} = React;

// hook the chat room channel that app.js opens
let room = null, me = '', listen = () => {}, changed = () => {};
const lib = window.supabase;
if (!lib) return;
window.supabase = Object.assign({}, lib, {createClient: (...args) => {
  const client = lib.createClient(...args), open = client.channel.bind(client), close = client.removeChannel.bind(client);
  client.channel = (name, opts) => {
    const c = open(name, opts);
    if (name.startsWith('room-')) {
      room = c; me = opts.config.presence.key;
      c.on('broadcast', {event: 'game'}, ({payload}) => c === room && listen(payload));
      changed(name);
    }
    return c;
  };
  client.removeChannel = c => { if (c === room) { room = null; changed(''); } return close(c); };
  return client;
}});
const send = payload => room?.send({type: 'broadcast', event: 'game', payload: {...payload, from: me}});

/* ---------- texts (0 = Chatgaiya, 1 = Bangla, 2 = English) ---------- */
const getLang = () => window.LANG || (() => { try { return JSON.parse(localStorage.getItem('lang')) || 'ctg'; } catch { return 'ctg'; } })();
const G = {
  title: ['🎮 খেলা', '🎮 গেমস', '🎮 Games'], sent: ['Request পাডাইসি...', 'রিকোয়েস্ট পাঠানো হয়েছে...', 'Request sent...'],
  declined: ['অচিন মানুষ এখন খেলতে চায় নো।', 'অপরিচিত ব্যক্তি এখন খেলতে চায় না।', "Stranger doesn't want to play right now."],
  quitNote: ['অচিন মানুষ game বন্ধ গইজ্জে।', 'অপরিচিত ব্যক্তি গেম বন্ধ করেছে।', 'Stranger closed the game.'],
  wants: g => [`অচিন মানুষ ${g} খেলতে চায়`, `অপরিচিত ব্যক্তি ${g} খেলতে চায়`, `Stranger wants to play ${g}`],
  accept: ['হ, খেলি', 'গ্রহণ', 'Accept'], no: ['না', 'না', 'No'], quit: ['বন্ধ', 'বন্ধ', 'Quit'], hide: ['লুকাই ✕', 'লুকান ✕', 'Hide ✕'],
  mine: ['🟢 তোর চাল', '🟢 আপনার চাল', '🟢 Your turn'], theirs: ['⏳ অচিন মানুষের চাল', '⏳ অপরিচিতের চাল', "⏳ Stranger's turn"],
  draw: ['🤝 ড্র', '🤝 ড্র', '🤝 Draw'], won: ['🏆 তুই জিতসো!', '🏆 আপনি জিতেছেন!', '🏆 You won!'], lost: ['অচিন মানুষ জিতসে', 'অপরিচিত ব্যক্তি জিতেছে', 'Stranger won'],
  pieces: ['তোর গুটি', 'আপনার গুটি', 'Your pieces'], you: ['তুই', 'আপনি', 'You'], white: ['সাদা', 'সাদা', 'white'], black: ['কালো', 'কালো', 'black'],
  again: ['আরেকটা খেলি', 'আবার খেলুন', 'Play again'], pick: d => [`${d} — একটা গুটি চাপ`, `${d} — একটি গুটি চাপুন`, `${d} — tap a piece`],
  last: n => [`(শেষে: ${n})`, `(শেষে: ${n})`, `(last: ${n})`]
};
const L = (k, ...a) => { const v = G[k]; return (typeof v === 'function' ? v(...a) : v)[{ctg: 0, bn: 1, en: 2}[getLang()]]; };

/* ---------- rules ---------- */
const NAMES = {chess: '♞ Chess', ludo: '🎲 Ludo', ttt: '❌ Tic-Tac-Toe'};
const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const SAFE = [0,8,13,21,26,34,39,47];
const absolute = (p, rel) => (rel + p * 26) % 52;
const fresh = g => ({g, turn: 0, win: null,
  ...(g === 'ttt' ? {b: Array(9).fill(null)} : g === 'chess' ? {fen: new Chess().fen()} : {pos: [[-1,-1,-1,-1],[-1,-1,-1,-1]], die: 0, last: 0, sixes: 0})});
const canMove = (s, i, die) => { const r = s.pos[s.turn][i]; return r < 0 ? die === 6 : r + die <= 56; };

// returns the new state, or null if the move is illegal
function apply(s, m) {
  if (s.win !== null) return null;
  const p = s.turn;
  if (s.g === 'ttt') {
    if (s.b[m.i] !== null) return null;
    const b = [...s.b]; b[m.i] = p;
    const won = LINES.some(l => l.every(k => b[k] === p));
    return {...s, b, turn: 1 - p, win: won ? p : b.every(x => x !== null) ? 'draw' : null};
  }
  if (s.g === 'chess') {
    const c = new Chess(s.fen);
    if (!c.move({from: m.f, to: m.t, promotion: 'q'})) return null;
    return {...s, fen: c.fen(), turn: 1 - p, win: c.in_checkmate() ? p : c.in_draw() || c.in_stalemate() ? 'draw' : null};
  }
  if (m.r) {
    if (s.die || !Number.isInteger(m.r) || m.r < 1 || m.r > 6) return null;
    const sixes = m.r === 6 ? s.sixes + 1 : 0;
    if (sixes === 3 || ![0,1,2,3].some(i => canMove(s, i, m.r))) return {...s, last: m.r, turn: 1 - p, sixes: 0};
    return {...s, die: m.r, last: m.r, sixes};
  }
  if (!s.die || ![0,1,2,3].includes(m.i) || !canMove(s, m.i, s.die)) return null;
  const pos = s.pos.map(x => [...x]), r = pos[p][m.i] < 0 ? 0 : pos[p][m.i] + s.die;
  pos[p][m.i] = r;
  let cut = false;
  if (r <= 50 && !SAFE.includes(absolute(p, r)))
    pos[1-p].forEach((x, k) => { if (x >= 0 && x <= 50 && absolute(1-p, x) === absolute(p, r)) { pos[1-p][k] = -1; cut = true; } });
  const again = s.die === 6 || cut || r === 56;
  return {...s, pos, die: 0, turn: again ? p : 1 - p, sixes: again ? s.sixes : 0, win: pos[p].every(x => x === 56) ? p : null};
}
window.GameRules = {fresh, apply};

/* ---------- boards ---------- */
function TicTacToe({s, mine, move}) {
  return h`<div class="grid grid-cols-3 gap-2">${s.b.map((v, i) => h`<button key=${i} class="aspect-square rounded-xl text-4xl bg-[#D1FAE5] text-[#065F46]" onClick=${() => mine && move({i})}>${v === null ? '' : v ? '⭕' : '❌'}</button>`)}</div>`;
}
function ChessBoard({s, mine, move, seat}) {
  const [from, setFrom] = useState(''), c = new Chess(s.fen);
  const targets = from && mine ? c.moves({square: from, verbose: true}).map(m => m.to) : [];
  let squares = [];
  c.board().forEach((row, y) => row.forEach((piece, x) => squares.push({piece, x, y, id: 'abcdefgh'[x] + (8 - y)})));
  if (seat === 1) squares.reverse();
  const tap = q => {
    if (!mine) return;
    if (targets.includes(q.id)) { move({f: from, t: q.id}); setFrom(''); }
    else setFrom(q.piece && q.piece.color === c.turn() ? q.id : '');
  };
  return h`<div class="grid grid-cols-8">${squares.map(q => h`<button key=${q.id} aria-label=${q.id} onClick=${() => tap(q)}
    class="aspect-square text-3xl leading-none" style=${{background: from === q.id ? '#FBBF24' : targets.includes(q.id) ? '#86EFAC' : (q.x + q.y) % 2 ? '#059669' : '#D1FAE5',
    color: q.piece?.color === 'w' ? '#fff' : '#111', textShadow: q.piece?.color === 'w' ? '0 0 3px #000' : 'none'}}>
    ${q.piece ? {p:'♟',n:'♞',b:'♝',r:'♜',q:'♛',k:'♚'}[q.piece.type] + '\uFE0E' : ''}</button>`)}</div>`;
}
const run = (x, y, dx, dy, n) => Array.from({length: n}, (_, i) => [x + dx*i, y + dy*i]);
const TRACK = [...run(1,6,1,0,5), ...run(6,5,0,-1,6), [7,0], ...run(8,0,0,1,6), ...run(9,6,1,0,6), [14,7],
  ...run(14,8,-1,0,6), ...run(8,9,0,1,6), [7,14], ...run(6,14,0,-1,6), ...run(5,8,-1,0,6), [0,7], [0,6]];
const HOME = [run(1,7,1,0,5), run(13,7,-1,0,5)], DONE = [[6,7],[8,7]];
const YARD = [[[1.5,1.5],[3.5,1.5],[1.5,3.5],[3.5,3.5]], [[10.5,10.5],[12.5,10.5],[10.5,12.5],[12.5,12.5]]];
const COLOR = ['#059669', '#EF4444'];
function Ludo({s, mine, move}) {
  const where = (p, i) => { const r = s.pos[p][i]; return r < 0 ? YARD[p][i] : r <= 50 ? TRACK[absolute(p, r)] : r < 56 ? HOME[p][r - 51] : DONE[p]; };
  const cell = ([x, y], fill, key) => h`<rect key=${key} x=${x} y=${y} width="1" height="1" fill=${fill} stroke="#94A89C" strokeWidth=".04"/>`;
  const stack = {};
  return h`<div><svg viewBox="0 0 15 15" class="w-full bg-white rounded-lg">
    <rect width="6" height="6" fill="#D1FAE5"/><rect x="9" y="9" width="6" height="6" fill="#FEE2E2"/><rect x="6" y="6" width="3" height="3" fill="#FDE68A"/>
    ${TRACK.map((t, i) => cell(t, i === 0 ? COLOR[0] : i === 26 ? COLOR[1] : SAFE.includes(i) ? '#FDE68A' : '#fff', 't' + i))}
    ${HOME.map((col, p) => col.map((t, i) => cell(t, COLOR[p], 'h' + p + i)))}
    ${[0,1].map(p => s.pos[p].map((r, i) => {
      const [x, y] = where(p, i), k = x + ',' + y, n = (stack[k] = (stack[k] || 0) + 1) - 1;
      const ready = mine && p === s.turn && s.die && canMove(s, i, s.die);
      return h`<circle key=${p + '-' + i} cx=${x + .5 + n * .12} cy=${y + .5 - n * .12} r=".38" fill=${COLOR[p]} stroke=${ready ? '#FBBF24' : '#fff'} strokeWidth=${ready ? '.2' : '.08'} onClick=${() => ready && move({i})}/>`;
    }))}
  </svg>
  <button class="mt-2 w-full rounded-xl py-2 text-white disabled:opacity-40" style=${{background: COLOR[s.turn]}} disabled=${!mine || !!s.die}
    onClick=${() => move({r: 1 + crypto.getRandomValues(new Uint32Array(1))[0] % 6})}>🎲 ${s.die ? L('pick', s.die) : 'Roll' + (s.last ? ' ' + L('last', s.last) : '')}</button></div>`;
}

/* ---------- panel ---------- */
function Games() {
  const [on, setOn] = useState(''), [open, setOpen] = useState(false), [game, setGame] = useState(null), [ask, setAsk] = useState(null), [wait, setWait] = useState(null), [note, setNote] = useState(''), [, setTick] = useState(0);
  useEffect(() => { changed = name => { setOn(name); setOpen(false); setGame(null); setAsk(null); setWait(null); setNote(''); }; }, []);
  useEffect(() => { const f = () => setTick(x => x + 1); window.addEventListener('langchange', f); return () => window.removeEventListener('langchange', f); }, []);
  listen = p => {
    if (p.t === 'invite' && NAMES[p.g]) { setAsk({g: p.g, id: p.id}); setOpen(true); }
    if (p.t === 'accept' && wait && p.id === wait.id) { setGame({id: p.id, seat: 0, s: fresh(wait.g)}); setWait(null); setNote(''); }
    if (p.t === 'no' && wait && p.id === wait.id) { setWait(null); setNote(L('declined')); }
    if (p.t === 'quit') { setGame(null); setAsk(null); setNote(L('quitNote')); }
    if (p.t === 'move') setGame(x => { if (!x || p.id !== x.id || x.s.turn === x.seat) return x; const s = apply(x.s, p.m || {}); return s ? {...x, s} : x; });
  };
  const mine = game && game.s.win === null && game.s.turn === game.seat;
  useEffect(() => { window.GamesUI = {open: () => setOpen(true)}; }, []);
  useEffect(() => { window.dispatchEvent(new CustomEvent('gamesturn', {detail: !!mine})); }, [mine]);
  if (!on) return null;
  const invite = g => { const id = crypto.randomUUID(); setWait({g, id}); setNote(L('sent')); send({t: 'invite', g, id}); };
  const accept = () => { setGame({id: ask.id, seat: 1, s: fresh(ask.g)}); setWait(null); setNote(''); send({t: 'accept', id: ask.id}); setAsk(null); };
  const quit = () => { send({t: 'quit'}); setGame(null); setNote(''); };
  const move = m => { const s = apply(game.s, m); if (!s) return; setGame({...game, s}); send({t: 'move', id: game.id, m}); };
  const Board = game && {chess: ChessBoard, ludo: Ludo, ttt: TicTacToe}[game.s.g];
  const btn = 'rounded-xl px-3 py-2 text-sm font-medium bg-[#059669] text-white';
  if (!open) return null;
  const who = game && (game.s.g === 'ludo' ? ' · ' + L('pieces') + ' ' + (game.seat ? '🔴' : '🟢') : game.s.g === 'chess' ? ' · ' + L('you') + ' ' + L(game.seat ? 'black' : 'white') : ' · ' + L('you') + ' ' + (game.seat ? '⭕' : '❌'));
  return h`<div class="fixed inset-x-0 top-24 z-10 mx-auto max-w-md px-3">
   <div class="rounded-2xl border border-[#E1E9E4] dark:border-[#1E2B24] bg-white dark:bg-[#111815] p-3 shadow-xl overflow-y-auto" style=${{maxHeight: '65dvh'}}>
    <div class="flex justify-between items-center mb-2"><b>${game ? NAMES[game.s.g] : L('title')}</b>
      <span class="flex gap-3 text-sm">${game && h`<button class="text-[#EF4444]" onClick=${quit}>${L('quit')}</button>`}<button onClick=${() => setOpen(false)}>${L('hide')}</button></span></div>
    ${ask && h`<div class="flex items-center gap-2 mb-2 text-sm"><span class="flex-1">${L('wants', NAMES[ask.g])}</span><button class=${btn} onClick=${accept}>${L('accept')}</button><button onClick=${() => { send({t: 'no', id: ask.id}); setAsk(null); }}>${L('no')}</button></div>`}
    ${note && h`<p class="text-sm mb-2">${note}</p>`}
    ${game ? h`<p class="text-sm mb-2">${game.s.win === null ? L(mine ? 'mine' : 'theirs') : game.s.win === 'draw' ? L('draw') : game.s.win === game.seat ? L('won') : L('lost')}${who}</p>
      <div class="mx-auto" style=${{maxWidth: '46dvh'}}><${Board} key=${game.id} s=${game.s} seat=${game.seat} mine=${mine} move=${move}/></div>
      ${game.s.win !== null && h`<button class=${btn + ' w-full mt-2'} onClick=${() => setGame(null)}>${L('again')}</button>`}`
    : h`<div class="grid gap-2">${Object.entries(NAMES).map(([g, n]) => h`<button key=${g} class=${btn} onClick=${() => invite(g)}>${n}</button>`)}</div>`}
   </div></div>`;
}
const el = document.body.appendChild(document.createElement('div'));
ReactDOM.createRoot(el).render(h`<${Games}/>`);
})();