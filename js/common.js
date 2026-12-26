// Faceless characters: kufi cap, robe, bare hands and feet, on a prayer mat.
const dot = (x, y, r, c) => `<circle class="${c}" cx="${x}" cy="${y}" r="${r}"/>`;
const head = (x, y, r = 11, tilt = 0) => `<g transform="rotate(${tilt} ${x} ${y})">${dot(x, y, r, 'skin')}<path class="cap" d="M${x - r} ${y - 2}a${r} ${r} 0 0 1 ${2 * r} 0Z"/><path class="trim" d="M${x - r + 1} ${y - 4}h${2 * r - 2}"/></g>`;
const limb = (d, w = 9, c = '') => `<path class="line ${c}" stroke-width="${w}" d="${d}"/>`;
const hand = (x, y) => dot(x, y, 5, 'skin');
const arm = (d, x, y) => `<path class="halo" d="${d}"/>` + limb(d, 10) + (x ? hand(x, y) : '');
const foot = (x, y) => `<ellipse class="skin" cx="${x}" cy="${y}" rx="7" ry="4"/>`;
const ground = '<rect class="mat" x="8" y="108" width="104" height="10" rx="3"/><path class="trim" d="M16 113H104" stroke-dasharray="2 6"/>';
const robe = '<path d="M46 38Q60 30 74 38L80 104Q60 109 40 104Z"/><path class="cut" d="M54 34L60 42L66 34M60 42V58"/><path class="trim" d="M43 99Q60 104 77 99"/>';
const feet = foot(51, 108) + foot(69, 108);
const seated = head(58, 22) + limb('M59 45L65 82', 20) + limb('M66 91L36 95', 16) + foot(88, 101) + limb('M40 104H84', 9);
const bust = '<path d="M30 114V76Q30 54 60 54T90 76V114Z"/><path class="cut" d="M50 56L60 68L70 56M60 68V100"/>' + head(60, 31, 19);
const drops = (...points) => points.map(([x, y]) => `<path class="drop" d="M${x} ${y}q-5 7-5 10a5 5 0 0 0 10 0q0-3-5-10Z"/>`).join('');

// Ghusl and tayammum
const whole = head(60, 34) + '<path d="M46 46Q60 40 74 46L83 104Q60 110 37 104Z"/><path class="cut" d="M54 45L60 52L66 45M60 52V68"/>' + foot(50, 110) + foot(70, 110);
const soil = '<path class="soil" d="M14 116Q60 88 106 116Z"/>' + dot(34, 111, 2, 'skin') + dot(62, 106, 2, 'skin') + dot(86, 111, 2, 'skin');
const shower = limb('M100 34V5H60V12', 5) + '<path d="M42 19C42 7 78 7 78 19Z"/><path class="trim" d="M45 19H75"/>';
const lower = (figure) => `<g transform="translate(18 34) scale(.7)">${figure}</g>`;
const faceHands = arm('M32 80Q14 68 42 36', 42, 36) + arm('M88 80Q106 68 78 36', 78, 36);
const forearm = arm('M34 72L24 92') + limb('M24 92L78 81', 10, 'bare') + hand(81, 80) + arm('M88 74Q98 96 66 85', 63, 84);

const FIGURES = {
  ghuslWhen: whole + drops([20, 30], [100, 30], [18, 66], [102, 66]),
  ghuslPour: shower + lower(bust) + drops([46, 22], [60, 23], [74, 22], [14, 56], [106, 56]),
  ghuslBody: shower + lower(whole) + drops([46, 22], [60, 23], [74, 22], [20, 52], [100, 52], [18, 84], [102, 84]),
  noWater: '<path class="drop" d="M60 16C60 16 32 56 32 77a28 28 0 0 0 56 0C88 56 60 16 60 16Z"/>' + arm('M24 28L96 104'),
  tayStrike: head(60, 19) + '<path d="M36 80V58Q36 38 60 38T84 58V80Z"/>' + soil + arm('M40 60Q30 80 45 98', 46, 100) + arm('M80 60Q90 80 75 98', 74, 100),
  tayFace: bust + faceHands + soil,
  tayArms: bust + forearm + soil,
  tayEnd: bust + drops([18, 40], [102, 40], [60, 72]),
  wuduHands: bust + arm('M34 74Q34 98 54 89', 56, 88) + arm('M86 74Q86 98 66 89', 64, 88) + drops([60, 62], [52, 97], [68, 97]),
  wuduMouth: bust + arm('M88 78Q94 98 68 48', 66, 44) + drops([46, 40], [38, 50]),
  wuduNose: bust + arm('M88 78Q96 90 68 40', 65, 35) + drops([54, 26], [44, 34]),
  wuduFace: bust + faceHands + drops([60, 14], [48, 42], [72, 42]),
  wuduArms: bust + forearm + drops([34, 62], [50, 64], [40, 96]),
  wuduHead: bust + arm('M88 78Q110 40 70 14', 66, 12) + drops([38, 4], [26, 18]),
  wuduEars: bust + arm('M32 80Q14 62 39 36', 41, 33) + arm('M88 80Q106 62 81 36', 79, 33) + drops([26, 16], [94, 16]),
  wuduFeet: '<path d="M34 6H86L84 40H66L60 24L54 40H36Z"/>' + limb('M46 36V88', 13, 'bare') + limb('M74 36V88', 13, 'bare') + foot(40, 94) + foot(80, 94) + drops([22, 68], [36, 60], [84, 60], [98, 68]) + ground,
  stand: ground + head(60, 21) + robe + feet + arm('M46 46Q42 70 62 72', 66, 72) + arm('M74 46Q78 70 58 68', 53, 68),
  takbir: ground + head(60, 22) + robe + feet + arm('M48 46L32 52L37 30', 38, 26) + arm('M72 46L88 52L83 30', 82, 26),
  ruku: ground + limb('M82 56V104', 14) + limb('M42 52L80 52', 20) + head(27, 49, 11, -75) + limb('M48 60L76 78', 8) + hand(79, 80) + foot(80, 107),
  sujud: ground + limb('M76 72L86 101', 14) + limb('M42 87L72 68', 20) + limb('M86 104H100', 8) + foot(105, 105) + head(24, 96, 11, -60) + limb('M46 86L42 104H32', 8) + hand(28, 105),
  sit: ground + seated + limb('M58 52L48 80L42 86', 8) + hand(40, 89),
  salam: ground + seated + limb('M58 52L48 80L42 86', 8) + hand(40, 89) + limb('M80 22H104M95 13L104 22L95 31', 5),
  water: '<path d="M60 16C60 16 32 56 32 77a28 28 0 0 0 56 0C88 56 60 16 60 16Z"/><path class="cut" d="M46 78a14 14 0 0 0 12 14"/>',
  earth: ground + '<path d="M16 108Q34 70 60 70T104 108Z"/>' + limb('M44 40v18M60 30v26M76 40v18', 7),
  book: '<path d="M18 32Q40 24 57 36V96Q40 84 18 90ZM102 32Q80 24 63 36V96Q80 84 102 90Z"/><path class="cut" d="M27 46q10-2 20 4M27 62q10-2 20 4M93 46q-10-2-20 4M93 62q-10-2-20 4"/>',
};
const figure = (name) => `<svg class="figure" viewBox="0 0 120 120" aria-hidden="true">${FIGURES[name] || ''}</svg>`;
const GROUPS = { purification: ['Purification', 'Paglilinis'], prayer: ['Prayers', 'Mga salah'], surah: ['Short surahs', 'Maiikling surah'] };

const App = {
  lang: 0, // 0 = English, 1 = Filipino
  listeners: [],
  t(en, tl) { return this.lang ? tl : en; },
  onLang(fn) { this.listeners.push(fn); fn(); },
  // Progress is saved in this browser.
  local() {
    try { return JSON.parse(localStorage.getItem('progress')) || {}; } catch { return {}; }
  },
};
try { App.lang = localStorage.getItem('lang') === '1' ? 1 : 0; } catch {}

function translate() {
  document.documentElement.lang = App.lang ? 'fil' : 'en';
  document.querySelectorAll('[data-tl]').forEach((el) => {
    el.dataset.en ??= el.textContent;
    el.textContent = App.t(el.dataset.en, el.dataset.tl);
  });
  document.querySelectorAll('[data-lang]').forEach((el) => { el.hidden = Number(el.dataset.lang) !== App.lang; });
  document.getElementById('lang').textContent = App.lang ? 'English' : 'Filipino';
}
document.getElementById('lang').onclick = () => {
  App.lang = 1 - App.lang;
  try { localStorage.setItem('lang', App.lang); } catch {}
  translate();
  App.listeners.forEach((fn) => fn());
};
translate();
document.querySelectorAll('nav a').forEach((a) => {
  if (a.pathname === location.pathname) a.setAttribute('aria-current', 'page');
});

// Hamburger menu on small screens.
const burger = document.getElementById('burger');
const setMenu = (open) => {
  burger.setAttribute('aria-expanded', open);
  document.getElementById('menu').classList.toggle('open', open);
};
burger.onclick = () => setMenu(burger.getAttribute('aria-expanded') !== 'true');
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { setMenu(false); burger.focus(); }
});
document.addEventListener('click', (e) => { if (!e.target.closest('.top')) setMenu(false); });
