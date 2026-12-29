'use strict';
/* The player's page. The session lives in this tab only (sessionStorage), for the hour the token is good;
   nothing here writes to the game. */
(() => {
  const API = 'https://api.hexboundapp.com/api';
  const SB = 'https://gqnyozmqbhgzprsftdzp.supabase.co/auth/v1';
  const KEY = 'sb_publishable_szgsQzDLwep3y_XWKSvCKQ_Cztx4kXG'; // public by design, the same kind the app carries
  const K = 'skargath-hero', V = 'skargath-pkce', IMG = '/assets/hero/';
  const $ = id => document.getElementById(id);
  const store = { get(k) { try { return sessionStorage.getItem(k); } catch { return null; } }, set(k, v) { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch {} } };
  const n = x => Number(x || 0).toLocaleString('en-US');
  let token = store.get(K);

  const show = id => { for (const m of ['gate', 'hall', 'nobody']) $(m).hidden = m !== id; };
  const say = t => { $('err').hidden = !t; $('err').lastElementChild.textContent = t || ''; };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const pic = (src, cls, alt = '') => { const e = el('img', cls); e.alt = alt; e.src = src; return e; };
  const safe = k => /^[\w-]{1,80}$/.test(k || '') ? k : '';

  function leave(message) {
    token = null; store.set(K, null);
    $('admin').elements.token.value = '';
    for (const x of ['gold', 'gems', 'admin', 'out']) $(x).hidden = true;
    show('gate'); say(message);
  }

  /* ── signing in ── */
  function keep(t) { token = t; store.set(K, t); }

  $('login').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target.elements, b = $('enter');
    if (!f.email.value.trim() || !f.password.value) return say('The guard needs both: your email and your password.');
    say(); b.disabled = true; b.setAttribute('aria-busy', 'true');
    try {
      const r = await fetch(API + '/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: f.email.value.trim(), password: f.password.value }) });
      const d = await r.json().catch(() => ({}));
      if (r.status === 429) return say('Too many knocks. Wait a minute and try again.');
      if (r.status === 401) return say('Wrong email or password. If you forgot it, reset it in the game.');
      if (r.status === 403) return say('This account is banned. Write to support if that is a mistake.');
      if (!r.ok || !d.access_token) return say('The gate is stuck. Try again in a minute.');
      f.password.value = ''; keep(d.access_token); await load();
    } catch { say('No answer from the city. Check your connection.'); }
    finally { b.disabled = false; b.removeAttribute('aria-busy'); }
  });

  document.querySelector('.eye').addEventListener('click', e => {
    const b = e.currentTarget, i = $('login').elements.password, on = i.type === 'password';
    i.type = on ? 'text' : 'password'; b.setAttribute('aria-pressed', on);
    b.firstElementChild.src = IMG + 'kit/' + (on ? 'mark-eye-shut' : 'mark-eye') + '.webp';
  });

  const b64 = u8 => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  $('google').addEventListener('click', async () => {
    const v = b64(crypto.getRandomValues(new Uint8Array(48)));
    store.set(V, v);
    const c = b64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))));
    location.href = SB + '/authorize?' + new URLSearchParams({ provider: 'google', redirect_to: location.origin + '/hero', code_challenge: c, code_challenge_method: 's256' });
  });

  /* Back from Google with a one-time code: worthless without the verifier kept in this tab. */
  async function fromGoogle() {
    const q = new URLSearchParams(location.search), code = q.get('code'), v = store.get(V);
    if (!code && !q.get('error')) return false;
    history.replaceState(null, '', location.pathname); store.set(V, null);
    if (!code || !v) { leave(q.get('error') === 'access_denied' ? '' : 'Google did not let you through. Try again.'); return true; }
    try {
      const r = await fetch(SB + '/token?grant_type=pkce', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify({ auth_code: code, code_verifier: v }) });
      const d = await r.json();
      if (!r.ok || !d.access_token) throw 0;
      keep(d.access_token); await load(true);
    } catch { leave('Google did not let you through. Try again.'); }
    return true;
  }

  $('out').addEventListener('click', () => leave());

  /* ── the hero ── */
  async function load(viaGoogle) {
    const r = await fetch(API + '/site/heroes', { headers: { Authorization: 'Bearer ' + token } });
    if (r.status === 401) {
      if (!viaGoogle) return leave('Your hour is up. Knock again.');
      leave(); $('nobodyT').textContent = 'The game does not know this Google account. Heroes are born in the game.'; return show('nobody');
    }
    if (!r.ok) return leave('The gate is stuck. Try again in a minute.');
    draw(await r.json());
  }

  const CLASS = { warrior: 'Warrior', rogue: 'Assassin', mage: 'Warlock', tank: 'Guardian' };
  const RACE = { human: 'Human', orc: 'Orc', skeleton: 'Skeleton', demon: 'Demon', dogfolk: 'Beastfolk' };
  const MAIN = { warrior: 'str', tank: 'str', rogue: 'agi', mage: 'int' };
  const ATTR = [['str', 'Strength'], ['agi', 'Agility'], ['vit', 'Vitality'], ['end', 'Endurance'], ['int', 'Intelligence'], ['wis', 'Wisdom'], ['luk', 'Luck'], ['cha', 'Charisma']];
  /* The same ten slots, in the same places, as on the hero's screen in the game. */
  const SLOTS = [['helmet', 1, 1], ['chest', 2, 1], ['legs', 3, 1], ['amulet', 1, 4], ['gloves', 2, 4], ['boots', 3, 4], ['ring', 4, 1], ['weapon', 4, 2], ['relic', 4, 3], ['belt', 4, 4]];
  const ALSO = { amulet: ['necklace'], ring: ['ring2'], relic: ['accessory', 'weapon_offhand'] };
  const TIER = ['common', 'uncommon', 'rare', 'epic', 'legendary'];

  function itemPic(g, cls) {
    const i = pic(IMG + 'item/' + (safe(g.imageKey) || 'none') + '.webp', cls);
    i.addEventListener('error', () => { if (/^https:\/\//.test(g.imageUrl || '')) i.src = g.imageUrl; else i.remove(); }, { once: true });
    return i;
  }

  function draw({ account, heroes }) {
    $('out').hidden = false;
    for (const [id, v] of [['gold', account.gold], ['gems', account.gems]]) { $(id).hidden = false; $(id).lastElementChild.textContent = n(v); }
    $('admin').hidden = !account.staff;
    $('admin').elements.token.value = account.staff && token ? token : '';
    if (!heroes.length) { $('nobodyT').textContent = 'This account has no hero yet. Heroes are born in the game.'; return show('nobody'); }
    const kin = $('kin'); kin.hidden = heroes.length < 2; kin.replaceChildren();
    heroes.forEach((h, i) => {
      const b = el('button'); b.append(pic(IMG + 'who/' + safe(h.avatar) + '.webp'), document.createTextNode(h.name), el('span', '', h.level));
      b.addEventListener('click', () => { hero(h); [...kin.children].forEach(x => x.setAttribute('aria-pressed', x === b)); });
      b.setAttribute('aria-pressed', i === 0); kin.append(b);
    });
    hero(heroes[0]); show('hall');
  }

  function bar(id, a, b) { $(id).textContent = n(a) + ' / ' + n(b); $(id + 'I').style.setProperty('--p', b ? Math.max(0, Math.min(1, a / b)) : 0); }

  function hero(h) {
    const hall = IMG + 'hall/' + (safe(h.hall) || 'cell') + '.webp', w = $('who');
    $('room').src = $('bg').src = hall;
    w.onerror = () => { w.onerror = null; w.src = '/assets/v2/hero-' + safe(h.origin) + '-' + safe(h.class) + '-700.webp'; };
    w.src = IMG + 'who/' + safe(h.avatar) + '.webp'; w.alt = h.name;
    $('name').textContent = h.name; $('lvl').textContent = h.level;
    $('cls').textContent = (RACE[h.origin] || '') + ' ' + (CLASS[h.class] || '');
    document.title = h.name + ' | Skargath';
    bar('hp', h.hp, h.maxHp); bar('st', h.stamina, h.maxStamina); bar('xp', h.xp, h.xpNext);

    $('thingP').hidden = true;
    const box = $('slots'); box.replaceChildren();
    for (const [slot, row, col] of SLOTS) {
      const g = h.gear.find(x => x.slot === slot) || h.gear.find(x => (ALSO[slot] || []).includes(x.slot));
      const s = el(g ? 'button' : 'div', 'slot'); s.style.gridArea = row + '/' + col;
      s.append(pic(IMG + 'kit/slot-bed.webp', 'bed'));
      if (g) {
        const tier = TIER.includes(g.rarity) ? g.rarity : 'common';
        s.append(itemPic(g, 'it'), pic(IMG + 'kit/slot-frame-' + tier + '.webp', 'fr'));
        if (g.upgrade > 0) s.append(el('b', '', '+' + g.upgrade));
        s.dataset.r = TIER.indexOf(tier); s.setAttribute('aria-label', g.name); s.setAttribute('aria-pressed', 'false');
        s.addEventListener('click', () => {
          const on = s.getAttribute('aria-pressed') !== 'true';
          for (const x of box.querySelectorAll('button')) x.setAttribute('aria-pressed', x === s && on);
          $('thingP').hidden = !on; if (!on) return;
          const t = el('div'), a = el('strong', '', g.name + (g.upgrade > 0 ? ' +' + g.upgrade : '')); a.style.color = 'var(--' + tier + ')';
          t.append(a, el('span', '', tier[0].toUpperCase() + tier.slice(1) + ', level ' + g.level));
          $('thing').replaceChildren(itemPic(g), t);
        });
      } else {
        const e = pic(IMG + 'kit/icon-' + (slot === 'weapon' ? 'weapon-offhand' : slot) + '.webp', 'it none', 'Empty: ' + slot);
        s.append(e, pic(IMG + 'kit/slot-frame-empty.webp', 'fr'));
      }
      box.append(s);
    }

    /* His best thing lies open from the start. */
    const best = h.gear.length && [...box.querySelectorAll('button')].sort((a, b) => b.dataset.r - a.dataset.r)[0];
    if (best) best.click();

    const rec = (v, t) => { const d = el('div', 'num'); d.append(el('b', '', v), el('span', '', t)); return d; };
    $('record').replaceChildren(rec(n(h.rating), 'Rating'), rec(n(h.wins), 'Wins'), rec(n(h.losses), 'Losses'), rec(n(h.streak), 'Wins in a row'));
    const row = (t, v, main) => { const d = el('div', main ? 'main' : ''); d.append(el('span', '', t), el('b', '', n(v))); return d; };
    $('attrs').replaceChildren(...ATTR.map(([k, t]) => row(t, h.attributes[k], MAIN[h.class] === k)), row('Armor', h.armor), row('Magic resist', h.magicResist));
  }

  /* Off the real address (previews) the game's server does not answer: ?demo shows a sample hero there. */
  const real = /(^|\.)skargath\.com$/.test(location.hostname);
  (async () => {
    if (!real && location.search.includes('demo')) return draw(await (await fetch(IMG + 'demo.json')).json());
    try { if (await fromGoogle()) return; if (token) return await load(); } catch { return leave('No answer from the city. Check your connection.'); }
    show('gate');
  })();
})();
