/* static/festive.js - holiday theme: snow, Santa hat, lights and a present hunt.
   nav.js loads it only until config.js festiveUntil, so it switches itself off.
   Finding every present unlocks the candy cane pin (static/pins.js). */
(function () {
    'use strict';
    const FOUND_KEY = 'umg_gifts', SNOW_KEY = 'umg_snow';
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const inGame = document.body.dataset.page === 'play';
    const page = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') || 'index';

    // One present per page: where it sits, and the clue shown until it's found
    const GIFTS = {
        index:         { at: '.howto-step:last-child', clue: 'Beat the clock on the home page.', url: './#howto' },
        calendar:      { at: '.cal-help', clue: 'Somewhere below your schedule.', url: './calendar.html' },
        leaderboard:   { at: '.legal-card', low: true, clue: 'Where the champions are listed.', url: './leaderboard.html' },
        'how-to-play': { at: '.legal-card', low: true, clue: 'Read the rules all the way to the end.', url: './how-to-play.html' },
        about:         { at: '.about-card .cta-section', clue: 'Get to know the Bisons behind the game.', url: './about.html' },
        account:       { at: '.legal-card', clue: 'Something is waiting on your account page.', url: './account.html' }
    };
    const ALL = Object.keys(GIFTS);

    const read = (key) => { try { return localStorage.getItem(key); } catch (e) { return null; } };
    const write = (key, v) => { try { localStorage.setItem(key, v); } catch (e) { /* private mode: lasts for this page */ } };
    let found = [];
    try { found = JSON.parse(read(FOUND_KEY) || '[]').filter(k => ALL.includes(k)); } catch (e) { /* start over */ }

    const GIFT_SVG = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 12C13 2 5 7 9 12M20 12C27 2 35 7 31 12" fill="none" stroke="#e6a10b" stroke-width="4" stroke-linecap="round"/><rect x="5" y="18" width="30" height="20" rx="3" fill="#c8313a"/><rect x="3" y="11" width="34" height="9" rx="2.5" fill="#dd4a4f"/><path d="M17 11h6v27h-6z" fill="#e6a10b"/></svg>';
    const HAT_SVG = '<svg class="hat" viewBox="0 0 120 84" aria-hidden="true"><path d="M16 66C22 26 52 6 78 10c18 3 30 18 33 38-10-10-20-13-28-9 8 8 12 17 13 27z" fill="#c8313a"/><path d="M50 26c14-6 28-3 33 13 4 8 11 16 13 27H70c-2-17-9-31-20-40z" fill="#a3252d"/><rect x="7" y="60" width="98" height="19" rx="9.5" fill="#fff"/><circle cx="109" cy="52" r="10" fill="#fff"/></svg>';
    const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html) n.innerHTML = html; return n; };

    // ---------- Santa hat + lights ----------
    document.querySelectorAll('.logo img, .bisonImg img').forEach(img => {
        const hero = !!img.closest('.bisonImg');
        const wrap = el(hero ? 'button' : 'span', hero ? 'hat-wrap hat-shake' : 'hat-wrap');
        img.replaceWith(wrap);
        wrap.append(img);
        wrap.insertAdjacentHTML('beforeend', HAT_SVG);
        if (!hero) return;
        wrap.type = 'button';
        wrap.setAttribute('aria-label', 'Shake snow off the hat');
        wrap.addEventListener('click', () => {
            wrap.classList.remove('go'); void wrap.offsetWidth; wrap.classList.add('go');
            const r = wrap.getBoundingClientRect();
            burst(r.left + r.width / 2, r.top + r.height * 0.1, ['#ffffff', '#cfe0f7', '#9db8dc']);
        });
    });
    const nav = document.querySelector('.nav');
    if (nav) {
        const lights = el('div', 'lights');
        const colors = ['#e6a10b', '#dd4a4f', '#4ad06a', '#5aa2f0'];
        for (let i = 0; i < 40; i++) lights.insertAdjacentHTML('beforeend', `<i style="left:calc(${i * 2.5}% + 10px);--c:${colors[i % 4]};animation-delay:${(i % 4) * -0.6}s"></i>`);
        nav.append(lights);
    }

    // ---------- Snow: behind the page, drifts away from the pointer ----------
    const canvas = el('canvas');
    canvas.id = 'snow';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);
    const ctx = canvas.getContext('2d');
    let flakes = [], W = 0, H = 0, wind = 0, lastX = null, last = 0, running = false;
    let snowOn = read(SNOW_KEY) ? read(SNOW_KEY) === 'on' : !calm;

    function size() {
        const d = Math.min(2, window.devicePixelRatio || 1);
        W = window.innerWidth; H = window.innerHeight;
        canvas.width = W * d; canvas.height = H * d;
        ctx.setTransform(d, 0, 0, d, 0, 0);
        const want = Math.round(Math.min(120, W * H / 11000) * (inGame ? 0.5 : 1));
        flakes = Array.from({ length: want }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 2.6, p: Math.random() * 6.3 }));
    }
    function frame(now) {
        if (!running) return;
        requestAnimationFrame(frame);
        if (now - last < 30) return;                 // ~30 fps is plenty and saves battery
        const dt = Math.min(0.06, (now - last) / 1000);
        last = now;
        wind *= 0.96;
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = document.documentElement.classList.contains('dark-mode') ? 'rgba(255,255,255,0.75)' : 'rgba(120,155,205,0.7)';
        ctx.beginPath();
        flakes.forEach(f => {
            f.p += dt;
            f.y += (18 + f.r * 16) * dt;
            f.x += (Math.sin(f.p) * 9 + wind * f.r) * dt;
            if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
            if (f.x > W + 5) f.x = -5; else if (f.x < -5) f.x = W + 5;
            ctx.moveTo(f.x + f.r, f.y);
            ctx.arc(f.x, f.y, f.r, 0, 6.3);
        });
        ctx.fill();
    }
    function snow() {
        const go = snowOn && !document.hidden;
        canvas.hidden = !snowOn;
        if (go && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
        else if (!go) running = false;
    }
    let sized;
    window.addEventListener('resize', () => { clearTimeout(sized); sized = setTimeout(size, 150); });
    window.addEventListener('pointermove', (e) => {
        if (lastX !== null) wind = Math.max(-60, Math.min(60, wind + (e.clientX - lastX) * 0.25));
        lastX = e.clientX;
    }, { passive: true });
    document.addEventListener('visibilitychange', snow);
    size();
    snow();

    // A small pop of dots from one spot
    function burst(x, y, colors) {
        if (calm) return;
        for (let i = 0; i < 26; i++) {
            const d = el('span');
            const s = 4 + Math.random() * 6, a = Math.random() * Math.PI * 2, far = 40 + Math.random() * 90;
            d.style.cssText = `position:fixed;z-index:950;left:${x}px;top:${y}px;width:${s}px;height:${s}px;border-radius:50%;pointer-events:none;background:${colors[i % colors.length]}`;
            document.body.append(d);
            d.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * far}px, ${Math.sin(a) * far + 70}px)`, opacity: 0 }],
                { duration: 700 + Math.random() * 500, easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)' }).onfinish = () => d.remove();
        }
    }

    // ---------- Present hunt ----------
    const hunt = el('div', 'hunt' + (inGame ? ' in-page' : ''));
    hunt.innerHTML = `<div class="hunt-panel" id="huntPanel" role="region" aria-label="Holiday present hunt" hidden></div>
        <button type="button" class="hunt-btn" aria-expanded="false" aria-controls="huntPanel">${GIFT_SVG}<span></span></button>`;
    const panel = hunt.firstElementChild, btn = hunt.lastElementChild;
    const footer = document.querySelector('footer');
    if (inGame && footer) footer.prepend(hunt);      // never floats over the game
    else document.body.append(hunt);

    function draw() {
        const n = found.length, done = n === ALL.length;
        btn.querySelector('span').textContent = `${n}/${ALL.length}`;
        btn.setAttribute('aria-label', `Present hunt: ${n} of ${ALL.length} found`);
        const next = ALL.find(k => !found.includes(k) && k !== page) || ALL.find(k => !found.includes(k));
        const row = ALL.map((k, i) => GIFT_SVG.replace('<svg', `<svg class="${i < n ? '' : 'miss'}"`)).join('');
        panel.innerHTML = done
            ? `<h2>You found them all!</h2><div class="hunt-prize"><img src="./assets/pin-candy.svg" alt="" width="42" height="54"><p>The candy cane pin is yours. It's your pin in solo games until the holidays are over. <a href="./play.html?diff=easy&rounds=5">Try it out</a></p></div>`
            : `<h2>Present hunt</h2><div class="hunt-row">${row}</div><p>${n ? '' : 'Six presents are hidden around the site. Find them all to unlock a holiday pin. '}<strong>${next === page ? 'One is on this page!' : 'Next clue:'}</strong> ${GIFTS[next].clue}${next === page ? '' : ` <a href="${GIFTS[next].url}">Go look</a>`}</p>`;
        const t = el('button', 'snow-toggle');
        t.type = 'button';
        t.textContent = snowOn ? 'Turn snow off' : 'Turn snow on';
        t.addEventListener('click', () => { snowOn = !snowOn; write(SNOW_KEY, snowOn ? 'on' : 'off'); snow(); t.textContent = snowOn ? 'Turn snow off' : 'Turn snow on'; });
        panel.append(t);
    }
    function open(show) { panel.hidden = !show; btn.setAttribute('aria-expanded', String(show)); }
    btn.addEventListener('click', () => open(panel.hidden));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { open(false); btn.focus(); } });
    document.addEventListener('click', (e) => { if (!panel.hidden && !hunt.contains(e.target) && !e.target.closest('.gift')) open(false); });
    draw();

    const here = GIFTS[page];
    const spot = here && !inGame && !found.includes(page) && document.querySelector(here.at);
    if (spot) {
        spot.classList.add('gift-spot');
        const g = el('button', here.low ? 'gift low' : 'gift', GIFT_SVG);
        g.type = 'button';
        g.setAttribute('aria-label', 'Open the hidden present');
        spot.append(g);
        g.addEventListener('click', () => {
            const r = g.getBoundingClientRect();
            found.push(page);
            write(FOUND_KEY, JSON.stringify(found));
            g.classList.add('open');
            burst(r.left + 24, r.top + 24, ['#e6a10b', '#dd4a4f', '#4ad06a', '#5aa2f0']);
            setTimeout(() => g.remove(), 600);
            draw();
            btn.classList.add('pop');
            open(true);
            btn.focus({ preventScroll: true });
        });
    }
})();
