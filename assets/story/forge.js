// Health bars on /evolution take hits and heal on their own, like in a duel:
// blood drops at once, the ghost trail follows, cracks under a quarter, the boss enrages.
(() => {
  const bars = [...document.querySelectorAll('#forge .hpb')];
  if (!bars.length) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scripts = {
    hero: [1, .82, .82, .61, .44, .44, .2, .2, .58, .86, 1],
    foe:  [1, .9, .74, .74, .55, .31, .31, .16, .16, .7, 1],
    boss: [1, .88, .76, .63, .5, .41, .3, .3, .22, .22, 1],
  };
  const shield = { foe: [0, .22, .22, .12, 0, 0, 0, 0, 0, 0, 0] };
  const kind = b => ['hero', 'foe', 'boss'].find(k => b.classList.contains('hp-' + k));
  function set(b, i) {
    const k = kind(b), s = scripts[k], v = s[i % s.length];
    const max = +b.dataset.max, sh = (shield[k] || [])[i % s.length] || 0;
    b.style.setProperty('--hp', v);
    b.style.setProperty('--sh', sh);
    // the ghost trail runs on a slower, later transition (CSS), so it lags behind a hit
    b.style.setProperty('--ghost', v);
    b.classList.toggle('low', v < .25);
    if (k === 'boss') b.classList.toggle('enraged', v < .35);
    b.querySelector('.num').textContent = `${Math.round(v * max)} / ${max}`;
  }
  if (still) { bars.forEach(b => set(b, 3)); return; }
  let step = 0, timer = 0;
  const run = () => { step++; bars.forEach((b, j) => setTimeout(() => set(b, step), j * 260)); };
  new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { if (!timer) timer = setInterval(run, 1500); }
    else { clearInterval(timer); timer = 0; }
  }), { threshold: .2 }).observe(document.getElementById('forge'));
})();
