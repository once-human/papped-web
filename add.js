// Reads who sent the invite from after the #, and makes the button that hands it to the app.
// Anyone can write a link, so everything in it is only ever shown as text, and nothing is sent anywhere.
'use strict';
const at = (id) => document.getElementById(id);
const blank = { who: at('who').textContent, letter: at('letter').textContent, under: at('under').textContent };

/** The first value for each name, like the app. Not URLSearchParams, which turns a + into a space. */
function values(hash) {
  const all = new Map();
  if (hash.length > 4000) return all;
  for (const pair of hash.replace(/^#/, '').split('&')) {
    const i = pair.indexOf('='), name = pair.slice(0, i);
    if (i < 1 || all.has(name)) continue;
    try { all.set(name, decodeURIComponent(pair.slice(i + 1))); } catch { /* Broken in sending. Treated as missing. */ }
  }
  return all;
}
/** Whole letters, so an accent, a Hindi vowel sign or an emoji is never cut in half. */
function letters(s) {
  return globalThis.Intl?.Segmenter ? Array.from(new Intl.Segmenter().segment(s), (x) => x.segment) : Array.from(s);
}
function invite(hash) {
  const v = values(hash);
  // Two public keys, 64 bytes: 86 letters of base64url, with or without the == at the end. The app needs the ==.
  const k = /^([A-Za-z0-9_-]{85}[AQgw])(?:==)?$/.exec(v.get('k') ?? '');
  if (!k) return null;
  // Line breaks, and marks that turn text around, have no place in a name.
  const tidy = (v.get('n') ?? '').replace(/[\p{Cc}\u2028\u2029]/gu, ' ').replace(/[\u00AD\u061C\u200B\u200E\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, '');
  // Forty letters, like the app, and none of them a tower of marks.
  const name = letters(tidy.replace(/\s+/g, ' ').trim()).filter((x) => x.length <= 24).slice(0, 40).join('').trim();
  const u = (v.get('u') ?? '').toLowerCase(), username = /^[a-z0-9._]{3,20}$/.test(u) ? u : null;
  const link = 'papped://add?k=' + encodeURIComponent(k[1] + '==') + (name ? '&n=' + encodeURIComponent(name) : '') + (username ? '&u=' + username : '');
  return { name, username, link };
}
function show() {
  const i = invite(location.hash);
  // An iPad says it's a Mac, and so does an iPhone asked for the desktop site.
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  at('who').textContent = i?.name || blank.who;
  at('letter').textContent = i?.name ? letters(i.name)[0] : blank.letter;
  at('under').textContent = i?.username ? '@' + i.username : i?.name || blank.under;
  at('wrong').hidden = Boolean(i) || location.hash.length < 2;
  at('open').hidden = !i || !apple;
  if (i) at('open').href = i.link; else at('open').removeAttribute('href');
  at('elsewhere').hidden = apple;
}
show();
addEventListener('hashchange', show);
