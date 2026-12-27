/* Client-side filter. window.moderate(text) -> null (ok) or reason */
(function (g) {
const WARNING = {
  ctg: '⚠️ সতর্কতা: নাম, নাম্বার, ছেলে/মেয়ে জিগানি বা গালি-অশ্লীল কথা পুরাপুরি নিষেধ! (এইডা গরলে chat বন্ধ অই যাইবো)',
  bn: '⚠️ সতর্কতা: ব্যক্তিগত তথ্য (নাম, নাম্বার), লিঙ্গ জিজ্ঞাসা বা অশালীন শব্দ সম্পূর্ণ নিষিদ্ধ! (বারবার করলে চ্যাট বন্ধ হয়ে যাবে)',
  en: '⚠️ Warning: names, numbers, gender questions and abusive words are strictly banned! (Repeat offences end the chat.)'
};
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
const GENDER = words('faz ফাজ ফ্যাজ');
// "male or female", "m/f", "xx or xy", "max or faz" ... in Latin and Bangla spellings (plain "male"/"female" is allowed)
const CON = '(?:\\/|\\\\|\\||-|or|ar|o|na|ba|vs|v\\/s|অর|অ|না|বা|আর|ও)';
const both = (a, b, need) => [[a, b], [b, a]].map(([x, y]) =>
  new RegExp('(?:^|[^\\p{L}\\p{M}])(?:' + x + ')\\s*' + CON + (need ? '' : '?') + '\\s*(?:' + y + ')(?![\\p{L}\\p{M}])', 'u'));
const GENDER_RX = [
  ...both('male|mail|mael', 'female|femail|femael'), ...both('m', 'f', 1), ...both('xx', 'xy'), ...both('maz|mz', 'faz'),
  ...both('মেল|মেইল|ম্যাল|ম্যাইল', 'ফিমেল|ফিমেইল|ফিম্যাল|ফিম্যেল'), ...both('এম', 'এফ', 1),
  ...both('এক্স\\s*এক্স|এক্সএক্স', 'এক্স\\s*ওয়াই|এক্সওয়াই'), ...both('মাজ । মায', 'ফাজ|ফ্যাজ')];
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
  if (GENDER_RX.some(r => r.test(text))) return 'gender';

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
  if (has(ASKNAME)) return 'askname';
  if (has(NAMES)) return 'name';
  return null;
};
g.MOD_WARNING = WARNING;
g.SOFT_WARNING = {   // me = shown to the sender, them = shown to the receiver; one text per language
  askname: {
    me: {ctg: '⚠️ এই জাগাত কারো নাম জিগানো ঠিক নঅ।', bn: '⚠️ এখানে কারও নাম জিজ্ঞাসা করা উচিত নয়।', en: "⚠️ It isn't appropriate to ask for someone's name here."},
    them: {ctg: '🔒 আপনের নিরাপত্তার কথা ভাবি এই জাগাত নাম কইবেন না।', bn: '🔒 আপনার নিরাপত্তার কথা ভেবে এখানে নাম বলবেন না।', en: "🔒 For your safety, please don't share your name here."}},
  name: {
    me: {ctg: '⚠️ এই জাগাত নিজের নাম কওয়া ঠিক নঅ, নিরাপত্তার কথা ভাবন।', bn: '⚠️ এখানে নিজের নাম বলা ঠিক নয়, নিরাপত্তার কথা ভাবুন।', en: "⚠️ Sharing your own name here isn't safe."},
    them: {ctg: '🔒 আপনের নিরাপত্তার কথা ভাবি এই জাগাত নাম কইবেন না।', bn: '🔒 আপনার নিরাপত্তার কথা ভেবে এখানে নাম বলবেন না।', en: "🔒 For your safety, please don't share your name here."}},
  social: {
    me: {ctg: '⚠️ এই জাগাত নিজের সোশ্যাল মিডিয়া (ফেসবুক, ইন্সটা, হোয়াটসঅ্যাপ) দিবেন না।', bn: '⚠️ এখানে নিজের সোশ্যাল মিডিয়া (ফেসবুক, ইন্সটাগ্রাম, হোয়াটসঅ্যাপ) শেয়ার করবেন না।', en: "⚠️ Don't share your social media (Facebook, Instagram, WhatsApp) here."},
    them: {ctg: '🔒 নিরাপত্তার কথা ভাবি সোশ্যাল মিডিয়ার আইডি কাউরে দিবেন না।', bn: '🔒 নিরাপত্তার কথা ভেবে কাউকে সোশ্যাল মিডিয়ার আইডি দেবেন না।', en: "🔒 For your safety, don't give anyone your social media ID."}}
};
})(typeof window !== 'undefined' ? window : globalThis);