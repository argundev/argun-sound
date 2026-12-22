// Bütün argun.dev siteleri için ortak dil ve sosyal hesap kodu.
// Asıl kopya: ~/Developer/argun.dev/merkez/dil.js (kural: DIL-VE-SOSYAL.md). Değişirse sitelere yeniden kopyala.
// Kullanım: <head> içinde, diğer kodlardan önce: <script src="/assets/dil.js" data-key="lang"></script>
//   data-key: sitenin kendi dil kaydı · data-json: kayıt JSON olarak yazılıyorsa
//   <div data-social></div> altı hesapla dolar · DIL.lang · DIL.set('tr') · DIL.mail · DIL.social()
(() => {
const me = document.currentScript, KEY = me.dataset.key || 'lang', JS = 'json' in me.dataset, AUTO = 'argun.oto', DAY = 864e5;
const ok = l => l === 'tr' || l === 'en' ? l : null;
const get = k => { try { return localStorage.getItem(k) } catch (e) { return null } };
const put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch (e) {} };
const own = () => ok((get(KEY) || '').replace(/"/g, '')), save = l => put(KEY, JS ? JSON.stringify(l) : l);
const live = /(^|\.)argun\.dev$/.test(location.hostname), bot = /bot|crawl|spider|slurp|lighthouse|headless/i.test(navigator.userAgent);
const cookie = l => { document.cookie = `argun_lang=${l}; Path=/; Max-Age=31536000; SameSite=Lax` + (live ? '; Domain=.argun.dev; Secure' : '') };
// Türkiye → tr, diğer ülkeler → en. Yalnız hiçbir kayıt yokken sorulur, sonucu bir gün saklanır.
const country = () => {
  if (!live || bot) return null;
  try { const x = new XMLHttpRequest(); x.open('GET', '/cdn-cgi/trace', false); x.send(); const m = /^loc=(\w+)/m.exec(x.responseText); return m ? (m[1] === 'TR' ? 'tr' : 'en') : null } catch (e) { return null }
};
const url = new URL(location.href), asked = ok(url.searchParams.get('lang'));
let lang = asked || ok((/(?:^|;\s*)argun_lang=(\w+)/.exec(document.cookie) || [])[1]);
if (lang) { save(lang); put(AUTO, null); if (asked) cookie(lang) }
else {
  const [al, at] = (get(AUTO) || '').split(':'), o = own();
  if (o && (o !== al || Date.now() - at < DAY)) lang = o;               // elle seçilmiş ya da bugün sorulmuş
  else { const c = country(); lang = c || o || 'en'; if (c) { save(c); put(AUTO, c + ':' + Date.now()) } }
}
if (asked && !bot) { url.searchParams.delete('lang'); history.replaceState(history.state, '', url) }

const NET = [
  ["Instagram", "https://www.instagram.com/argun.dev", "https://www.instagram.com/dev.argun", "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"],
  ["YouTube", "https://www.youtube.com/@argundev", "https://www.youtube.com/@hiargun", "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"],
  ["TikTok", "https://www.tiktok.com/@argun.dev", "https://www.tiktok.com/@hiargun", "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"],
  ["X", "https://x.com/argun_dev", "https://x.com/hiargun", "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"],
  ["Facebook", "https://www.facebook.com/argundevtr", "https://www.facebook.com/hiargun", "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"],
  ["Pinterest", "https://www.pinterest.com/argundev", "https://www.pinterest.com/hiargun", "M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.607 0 11.985-5.365 11.985-11.987C23.97 5.39 18.592.026 11.985.026L12.017 0z"]
];
const social = () => NET.map(([n, tr, en, d]) => `<a href="${DIL.lang === 'tr' ? tr : en}" target="_blank" rel="me noopener" aria-label="${n}" title="${n}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></a>`).join('');
const css = document.createElement('style');
css.textContent = '[data-social]{display:flex;flex-wrap:wrap;gap:2px}[data-social] a{width:40px;height:40px;display:grid;place-items:center;padding:0;margin:0;border:0;background:none;color:inherit;opacity:.75;transition:opacity .2s,color .2s}[data-social] a:hover,[data-social] a:focus-visible{opacity:1;color:#FF4A1C}[data-social] svg{width:18px;height:18px;fill:currentColor;stroke:none}';
document.head.append(css);

function fill() {
  document.querySelectorAll('[data-social]').forEach(e => { if (e.dataset.social !== DIL.lang) { e.dataset.social = DIL.lang; e.setAttribute('translate', 'no'); e.innerHTML = social() } });
  document.querySelectorAll('a[href^="mailto:hello@argun.dev"],a[href^="mailto:hi@argun.dev"]').forEach(a => {
    a.href = a.getAttribute('href').replace(/(hello|hi)@argun\.dev/, DIL.mail); if (/^(hello|hi)@argun\.dev$/.test(a.textContent.trim())) a.textContent = DIL.mail });
}
// Diğer argun.dev sitelerine giden bağlantı o anki dili taşır (decoded'da İngilizce ana sayfa /en/).
const SITE = /^(?:(?:tools|games|coop|arena|sound|art|focus|decoded)\.)?argun\.dev$/;
const carry = e => {
  const a = e.target.closest && e.target.closest('a[href^="http"]'); if (!a) return;
  const u = new URL(a.href); if (!SITE.test(u.hostname) || u.hostname === location.hostname) return;
  if (u.hostname === 'decoded.argun.dev' && /^\/(en\/)?$/.test(u.pathname) && DIL.lang === 'en') { u.pathname = '/en/'; u.searchParams.delete('lang') }
  else { if (u.hostname === 'decoded.argun.dev' && u.pathname === '/en/') u.pathname = '/'; u.searchParams.set('lang', DIL.lang) }
  if (a.href !== u.href) a.href = u.href;
};
for (const t of ['pointerover', 'touchstart', 'focusin', 'click']) document.addEventListener(t, carry, { capture: true, passive: true });

const DIL = window.DIL = {
  lang, asked, social, fill,
  get mail() { return DIL.lang === 'tr' ? 'hello@argun.dev' : 'hi@argun.dev' },
  set(l) { if (!ok(l)) return; DIL.lang = l; save(l); put(AUTO, null); cookie(l); document.documentElement.lang = l; setTimeout(fill) },
};
document.documentElement.lang = lang;
addEventListener('DOMContentLoaded', () => { fill(); const c = document.querySelector('link[rel=canonical]'); if (asked === 'tr' && c) c.href = c.href.split('?')[0] + '?lang=tr' });
addEventListener('load', fill);
})();
