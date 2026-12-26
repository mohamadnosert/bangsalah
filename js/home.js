const $ = (id) => document.getElementById(id);
const el = (tag, className = '', text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
const ICONS = { wudu: 'water', ghusl: 'water', tayammum: 'earth', fajr: 'takbir', dhuhr: 'stand', asr: 'ruku', maghrib: 'sujud', isha: 'sit' };

let lessons = [], saved = {}, samples = [], shown = 0;

// Starts paused for people who ask their device to reduce motion.
let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
const step = () => { shown = (shown + 1) % samples.length; drawPreview(); };

// A small working preview built from real Fajr steps.
function drawPreview() {
  if (!samples.length) return;
  const s = samples[shown];
  const card = $('preview');
  const figureBox = el('div');
  figureBox.innerHTML = figure(s.figure); // our own drawings, not user input
  const ar = el('p', 'ar', s.said?.arabic);
  ar.lang = 'ar';
  ar.dir = 'rtl';
  const foot = el('div', 'preview-foot');
  samples.forEach((_, n) => {
    const dot = el('button', 'dot');
    dot.type = 'button';
    dot.setAttribute('aria-label', `${App.t('Step', 'Hakbang')} ${n + 1}`);
    if (n === shown) dot.setAttribute('aria-current', 'step');
    dot.onclick = () => { paused = true; shown = n; drawPreview(); card.querySelectorAll('.dot')[n].focus(); };
    foot.append(dot);
  });
  card.replaceChildren(figureBox, el('h2', '', App.t(s.title_en, s.title_tl)), ar, el('p', 'mut', s.said ? s.said.translit : App.t('Wash from hairline to chin, ear to ear.', 'Mula noo hanggang baba, tainga hanggang tainga.')), foot);
  card.hidden = false;
}

// SVG attributes, not inline styles: the Content-Security-Policy blocks those.
const ring = (percent) => `<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="36"/>${percent
  ? `<circle class="arc" cx="40" cy="40" r="36" pathLength="100" stroke-dasharray="${percent} 100" transform="rotate(-90 40 40)"/>` : ''}</svg>`;

function drawLessons() {
  // The suggested stop is the first unfinished lesson on the path. Nothing is locked.
  const here = Object.keys(GROUPS).flatMap((key) => lessons.filter((l) => l.category === key))
    .find((l) => !saved[l.slug]?.completed);
  $('lessons').replaceChildren(...Object.entries(GROUPS).map(([key, label], n) => {
    const section = el('section', 'group');
    const title = el('h2', '', App.t(...label));
    title.prepend(el('span', 'num', String(n + 1)));
    const path = el('ol', 'path');
    lessons.filter((l) => l.category === key).forEach((l) => {
      const p = saved[l.slug];
      const item = el('li', [p?.completed ? 'complete' : '', l === here ? 'here' : ''].join(' '));
      const row = el('a', 'stop');
      row.href = `learn.html?lesson=${l.slug}`;
      const badge = el('span', 'ring');
      badge.innerHTML = ring(p?.completed ? 100 : p ? Math.round((p.step + 1) / l.steps * 100) : 0) + figure(ICONS[l.slug] || 'book');
      if (p?.completed) badge.append(el('span', 'check', '✓'));
      const state = p?.completed ? App.t('Done', 'Tapos')
        : p ? `${App.t('Step', 'Hakbang')} ${p.step + 1}/${l.steps}`
        : l.rakaat ? `${l.rakaat} rak'ah` : `${l.steps} ${App.t(Number(l.steps) === 1 ? 'step' : 'steps', 'hakbang')}`;
      const text = el('span', 'text');
      text.append(el('strong', '', App.t(l.name_en, l.name_tl)), el('span', p?.completed ? 'ok small' : 'mut small', state));
      row.append(badge, text);
      item.append(row);
      path.append(item);
    });
    section.append(title, path);
    return section;
  }));
}

// Returning visitors go straight back to their last lesson.
function drawStart() {
  let last = null;
  try { last = localStorage.getItem('last'); } catch {}
  const l = lessons.find((x) => x.slug === last);
  $('start').textContent = l ? `${App.t('Continue', 'Ituloy')}: ${App.t(l.name_en, l.name_tl)}` : App.t('Start learning', 'Magsimulang mag-aral');
  if (l) $('start').href = `learn.html?lesson=${l.slug}`;
}

App.onLang(() => { if (!lessons.length) return; drawStart(); drawLessons(); drawPreview(); });

lessons = LESSONS.map((l) => ({ ...l, steps: l.steps.length }));
saved = App.local();
drawStart();
drawLessons();
if (location.hash === '#lessons') $('lessons').scrollIntoView();

// Short steps only, from different lessons: [lesson, step figure, start of the recitation].
const allSteps = LESSONS.flatMap((l) => l.steps);
const words = (start) => allSteps.flatMap((s) => s.recitations).find((r) => start && r.translit.startsWith(start));
samples = [['wudu', 'wuduHands', 'Bismillah'], ['wudu', 'wuduFace'], ['fajr', 'takbir', 'Allahu'],
  ['fajr', 'ruku', "Subhana rabbiyal-'azim"], ['fajr', 'sujud', "Subhana rabbiyal-a'la"], ['fajr', 'salam', 'As-salamu']]
  .map(([slug, fig, start]) => {
    const found = LESSONS.find((l) => l.slug === slug)?.steps.find((s) => s.figure === fig);
    // "Bismillah" alone, not the longer Al-Fatihah that starts the same way.
    const said = start === 'Bismillah' ? allSteps.flatMap((s) => s.recitations).find((r) => r.translit === 'Bismillah') : words(start);
    return found && { ...found, said };
  }).filter(Boolean);
drawPreview();
// Wait while someone is reading it with the pointer or keyboard, or the tab is hidden.
setInterval(() => {
  const card = $('preview');
  if (!paused && !document.hidden && samples.length > 1 && !card.matches(':hover') && !card.querySelector(':focus-visible')) step();
}, 6000);
