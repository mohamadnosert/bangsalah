const LEVELS = { required: ['Required', 'Kailangan'], sunnah: ['Sunnah', 'Sunnah'], emphasised: ['Emphasised sunnah', 'Mariing sunnah'], info: ['Guide', 'Gabay'] };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const view = document.getElementById('view');
const tabs = document.getElementById('tabs');
let lessons = [], lesson, i = 0, saved = {};

function open(slug) {
  lesson = LESSONS.find((x) => x.slug === slug);
  i = Math.min(saved[slug]?.step || 0, lesson.steps.length - 1);
  try { localStorage.setItem('last', slug); } catch {}
  try { history.replaceState(null, '', `?lesson=${slug}`); } catch {} // may be blocked for local files
  draw();
}

function move(to) {
  if (to < 0 || to >= lesson.steps.length) return;
  i = to;
  draw();
  const slug = lesson.slug;
  saved[slug] = { step: to, completed: saved[slug]?.completed || to === lesson.steps.length - 1 };
  try { localStorage.setItem('progress', JSON.stringify(saved)); } catch {}
}

function draw() {
  tabs.setAttribute('aria-label', App.t('Choose a lesson', 'Pumili ng aralin'));
  tabs.replaceChildren(...Object.entries(GROUPS).map(([key, label]) => {
    const group = document.createElement('optgroup');
    group.label = App.t(...label);
    group.append(...lessons.filter((l) => l.category === key)
      .map((l) => new Option(App.t(l.name_en, l.name_tl), l.slug, false, l.slug === lesson?.slug)));
    return group;
  }));
  if (!lesson) return;
  const s = lesson.steps[i];
  const next = lessons[lessons.findIndex((l) => l.slug === lesson.slug) + 1];
  const L = App.lang ? 'tl' : 'en';
  const rakah = s.rakah ? `rak'ah ${s.rakah}/${lesson.rakaat} · ` : '';
  view.innerHTML = `
    <p class="mut">${rakah}${App.t('step', 'hakbang')} ${i + 1}/${lesson.steps.length}</p>
    <progress max="${lesson.steps.length}" value="${i + 1}"></progress>
    <details class="card about"${i ? '' : ' open'}><summary>${App.t('About this lesson', 'Tungkol sa araling ito')}</summary>
      <p>${esc(ABOUT[lesson.slug][App.lang])}</p>
      ${lesson.category === 'prayer' ? `<p class="mut">${App.t('Exact times change daily and by place. Check your local masjid timetable.', 'Nagbabago ang eksaktong oras araw-araw at ayon sa lugar. Tingnan ang oras sa inyong masjid.')}</p>` : ''}</details>
    <div class="card">
      ${figure(s.figure)}
      <span class="tag ${esc(s.level)}">${App.t(...LEVELS[s.level])}</span>
      <h2>${esc(s[`title_${L}`])}</h2>
      <p>${esc(s[`how_${L}`])}</p>
      ${s.recitations.map((r) => `<div class="say"><p class="ar" lang="ar" dir="rtl">${esc(r.arabic)}</p><p><em>${esc(r.translit)}</em></p><p class="mut">${esc(r[`meaning_${L}`])}</p>${r.audio ? `<audio controls preload="none" src="audio/${encodeURIComponent(r.audio)}"></audio>` : ''}</div>`).join('')}
    </div>
    ${i === lesson.steps.length - 1 ? `<div class="card done"><strong>${App.t('Alhamdulillah, lesson complete.', 'Alhamdulillah, tapos na ang aralin.')}</strong>
      <p class="mut">${App.t('Well done. Review it whenever you like, a little at a time.', 'Magaling. Balikan ito kahit kailan, paunti-unti.')}</p>
      <div class="row"><button id="again">${App.t('Start again', 'Ulitin')}</button>${next ? `<a class="btn go" href="learn.html?lesson=${esc(next.slug)}">${App.t('Next lesson', 'Susunod na aralin')}: ${esc(App.t(next.name_en, next.name_tl))}</a>` : ''}</div></div>` : ''}
    <div class="nav">
      <button id="back" ${i ? '' : 'disabled'}>${App.t('Back', 'Bumalik')}</button>
      <button id="next" class="go" ${i < lesson.steps.length - 1 ? '' : 'disabled'}>${App.t('Next', 'Susunod')}</button>
    </div>`;
  document.getElementById('back').onclick = () => move(i - 1);
  document.getElementById('next').onclick = () => move(i + 1);
  document.getElementById('again')?.addEventListener('click', () => move(0));
}

tabs.onchange = () => open(tabs.value);
document.addEventListener('keydown', (e) => {
  if (!lesson || e.target.closest('select, audio')) return;
  if (e.key === 'ArrowRight') move(i + 1);
  if (e.key === 'ArrowLeft') move(i - 1);
});

lessons = LESSONS;
saved = App.local();
const wanted = new URLSearchParams(location.search).get('lesson');
open(lessons.some((l) => l.slug === wanted) ? wanted : lessons[0].slug);
App.onLang(draw);
