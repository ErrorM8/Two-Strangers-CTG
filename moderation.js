/* Client-side filter. window.moderate(text) -> null (ok) or reason */
(function (g) {
const WARNING = '⚠️ সতর্কতা / Warning: ব্যক্তিগত তথ্য (নাম, নাম্বার), লিঙ্গ জিজ্ঞাসা বা অশালীন শব্দ ব্যবহার সম্পূর্ণ নিষিদ্ধ! (এসব হতা কইলে চ্যাট বন্ধ হই যাইবো)\nNo names, numbers, gender questions or abusive words.';
const words = s => new Set(s.normalize('NFC').split(' '));
const PERSONAL = words('number num nmbr phone phn mobile নাম্বার নম্বর ফোন');
const ASKNAME = words('name nam naam নাম');
const SOCIAL = words('whatsapp wp imo fb facebook insta instagram ig snapchat telegram tiktok messenger id আইডি ফেসবুক ইমো ইনস্টাগ্রাম হোয়াটসঅ্যাপ টেলিগ্রাম');
let NAMES;
// digit+unit words that are not usernames: 2ta, 1st, 100tk, 5pm ...
const UNIT = /^\d+(st|nd|rd|th|am|pm|ta|ti|tar|tay|tk|taka|km|kg|gb|mb|min|hr|hrs|year|years|yrs|bar|jon|din|mash|bochor|sec|g|k|s)$/;
const NUMBERED = /^(hsc|ssc|covid|class|batch|road|sector|iphone|fifa|gta)\d+$/;
function isUsername(text) {
  const social = /(insta|\big\b|fb|facebook|snap|telegram|tiktok|\bid\b|ইনস্টা|আইডি)/.test(text);
  return text.split(/\s+/).some(raw => {
    const t = raw.replace(/^[("'\[]+|[)"'\],!?;:.]+$/g, '');
    if (/^@[a-z0-9._]{3,}$/.test(t)) return true;
    if (!/^[a-z0-9._]+$/.test(t) || !/[a-z]/.test(t)) return false;
    if (/_/.test(t)) return true;
    if (social && /[a-z0-9]\.[a-z0-9]/.test(t)) return true;
    if (/^[a-z.]{3,}\d+$/.test(t)) return !NUMBERED.test(t);
    return /^\d+[a-z.]{3,}$/.test(t) && !UNIT.test(t);
  });
}
const GENDER = words('male female');
const BAD = words('putki goa gowa magi khanki chuda chudi bal baal bessa bhodai bokachoda madarchod bainchod nunu gud voda fuck fck fuk fucking fucker bitch dick pussy nude nudes horny boobs boob ass asshole sex পুটকি গোয়া মাগি খানকি চোদা চুদি বাল বেশ্যা ভোদাই বোকচোদা মাদারচোদ বাইনচোদ নুনু গুদ ভোদা ধন');
const LONG = ['fuck','bitch','pussy','madarchod','bainchod','bokachoda','khanki','maleorfemale','femaleormale','boyorgirl','girlorboy','polanamaiya','maiyanapola','chelenameye','meyenachele','ছেলেনামেয়ে','মেয়েনাছেলে','পোলানামাইয়া','মাইয়ানাপোলা'].map(w => w.normalize('NFC'));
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
  // strike checks end here; below are soft warnings (no strike)
  if (isUsername(text)) return 'username';
  const has = set => all.some(t => set.has(t) || set.has(t.replace(BN_SUFFIX, '')) || set.has(t.replace(/(র|ের)$/, '')));
  if (has(SOCIAL) || ['whatsapp','facebook','instagram'].some(w => squash.includes(w))) return 'social';
  NAMES = NAMES || words(g.BD_NAMES || '');
  if (has(ASKNAME) || has(NAMES)) return 'name';
  return null;
};
g.MOD_WARNING = WARNING;
g.SOFT_WARNING = {
  name: '⚠️ এখানে তোমার নাম শেয়ার না করাই ভালো। তবুও পাঠাতে চাইলে আবার Send চাপো।',
  social: '⚠️ এখানে তোমার সোশ্যাল মিডিয়া শেয়ার করিও না। তবুও পাঠাতে চাইলে আবার Send চাপো।'
};
})(typeof window !== 'undefined' ? window : globalThis);