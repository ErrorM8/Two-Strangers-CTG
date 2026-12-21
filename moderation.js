/* Client-side filter. window.moderate(text) -> null (ok) or reason */
(function (g) {
const WARNING = '⚠️ সতর্কতা / Warning: ব্যক্তিগত তথ্য (নাম, নাম্বার), লিঙ্গ জিজ্ঞাসা বা অশালীন শব্দ ব্যবহার সম্পূর্ণ নিষিদ্ধ! (এসব হতা কইলে চ্যাট বন্ধ হই যাইবো)\nNo names, numbers, gender questions or abusive words.';
const words = s => new Set(s.normalize('NFC').split(' '));
const PERSONAL = words('name nam naam number num nmbr phone phn mobile whatsapp wp imo fb facebook insta instagram নাম নাম্বার নম্বর ফোন আইডি');
const GENDER = words('male female');
const BAD = words('putki goa gowa magi khanki chuda chudi bal baal bessa bhodai bokachoda madarchod bainchod nunu gud voda fuck fck fuk fucking fucker bitch dick pussy nude nudes horny boobs boob ass asshole sex পুটকি গোয়া মাগি খানকি চোদা চুদি বাল বেশ্যা ভোদাই বোকচোদা মাদারচোদ বাইনচোদ নুনু গুদ ভোদা ধন');
const LONG = ['fuck','bitch','pussy','madarchod','bainchod','bokachoda','khanki','whatsapp','facebook','instagram','maleorfemale','femaleormale','boyorgirl','girlorboy','polanamaiya','maiyanapola','chelenameye','meyenachele','ছেলেনামেয়ে','মেয়েনাছেলে','পোলানামাইয়া','মাইয়ানাপোলা'].map(w => w.normalize('NFC'));
const BN_SUFFIX = /(টা|টি|ের|ডা|গান)$/;
const LEET = { 4:'a', 3:'e', 1:'i', 0:'o', '@':'a', $:'s' };

g.moderate = function (raw) {
  const text = String(raw).normalize('NFC').replace(/[\u200B-\u200D\uFEFF]/g, '').toLowerCase();
  if (/[🦊🐓🐔🐈🍆🍑💦]/u.test(text)) return 'emoji';
  if (/[.,]\s*\|\s*[.,]|\(\s*\)/.test(text)) return 'gesture';
  const ascii = text.replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d));
  if (/01[3-9]\d{8}/.test(ascii.replace(/[\s\-.()*_+]/g, ''))) return 'phone';
  if (/https?:|www\.|[a-z0-9-]\s*(\.|\(dot\)|\sdot\s)\s*(com|bd|xyz|net|org|info|io|me|ly|gg)(?![a-z])/.test(text)) return 'link';
  if (/(^|[^a-z])(m\s*(\/|\\|or|na)\s*f|f\s*(\/|\\|or|na)\s*m)($|[^a-z])/.test(text)) return 'gender';
  if (/তোমার নাম|তুমার নাম/.test(text) || /(^|\s)id\s*(dao|den|de|daw|diba)(\s|$)/.test(text)) return 'personal';

  const leet = text.split(/\s+/).map(t => /[a-z]/.test(t) ? t.replace(/[4310@$]/g, c => LEET[c]) : t).join(' ');
  const split = s => s.split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);
  const tokens = split(leet);
  const joined = split(leet.replace(/(?<=\p{L})[*._\-]+(?=\p{L})/gu, ''));
  // glue spaced-out letters: "f u c k" -> "fuck"
  const spaced = []; let run = '';
  for (const t of [...tokens, '']) {
    if ([...t.replace(/\p{M}/gu, '')].length === 1) run += t;
    else { if (run) spaced.push(run); run = ''; }
  }
  const all = [...tokens, ...joined, ...spaced];
  for (const t of [...all]) all.push(t.replace(/(.)\1{2,}/gu, '$1$1'), t.replace(/(.)\1{2,}/gu, '$1'));
  for (let t of all) {
    const forms = [t, t.replace(BN_SUFFIX, '')];
    if (forms.some(f => PERSONAL.has(f))) return 'personal';
    if (forms.some(f => GENDER.has(f))) return 'gender';
    if (forms.some(f => BAD.has(f))) return 'profanity';
    if (/^dh[o*]+i?n(ta|er|da)?$/.test(t)) return 'profanity';
  }
  // s...x, with "six" whitelisted
  for (const t of leet.split(/\s+/)) {
    const c = t.replace(/^[^a-z]+|[^a-z]+$/g, '');
    if (/^s[a-z0-9*._-]*x$/.test(c) && c !== 'six') return 'profanity';
    if (/^dh([*._\-]+|[o*]+)i?[*._\-]*n(ta|er|da)?$/.test(c)) return 'profanity';
  }
  const squash = tokens.join(''), dedup = squash.replace(/(.)\1+/gu, '$1');
  if (LONG.some(w => squash.includes(w) || dedup.includes(w))) return 'blocked';
  return null;
};
g.MOD_WARNING = WARNING;
})(typeof window !== 'undefined' ? window : globalThis);
