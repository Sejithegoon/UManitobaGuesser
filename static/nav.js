/* static/nav.js  -  shared by every page: mobile dropdown menu + smooth theme switch */
(function () {
    'use strict';
    const root = document.documentElement;

    // ---------- Theme toggle polish (the toggle itself is each page's toggleTheme()) ----------
    let themeTimer;
    document.querySelectorAll('.theme-toggle[onclick]').forEach(btn => {
        btn.addEventListener('click', () => {
            // Fade colours across the whole page for a moment, then remove so it never slows normal use
            root.classList.add('theme-anim');
            clearTimeout(themeTimer);
            themeTimer = setTimeout(() => root.classList.remove('theme-anim'), 450);

            const icon = btn.querySelector('i');
            if (icon) {
                icon.classList.remove('spin');
                void icon.offsetWidth;          // restart the animation
                icon.classList.add('spin');
                icon.addEventListener('animationend', () => icon.classList.remove('spin'), { once: true });
            }
        });
    });

    // ---------- Mobile dropdown ----------
    const nav = document.getElementById('siteNav');
    const btn = document.getElementById('menuToggle');
    if (!nav || !btn) return;
    const icon = btn.querySelector('i');

    function setOpen(open) {
        nav.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', String(open));
        btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        if (icon) icon.className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
    }

    btn.addEventListener('click', () => setOpen(!nav.classList.contains('open')));

    // Close when a link is picked, when tapping outside, on Escape, or when the screen gets wide
    nav.querySelectorAll('.links a').forEach(a => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('click', e => { if (!nav.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); btn.focus(); }
    });
    window.matchMedia('(min-width: 769px)').addEventListener('change', e => { if (e.matches) setOpen(false); });
})();

/* Confetti from one spot: Bullseye, a finished degree, holiday presents */
window.UMGBurst = function (x, y, count = 40, colors = ['#e6a10b', '#dd4a4f', '#4ad06a', '#5aa2f0']) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const reach = 60 + count * 2;
    for (let i = 0; i < count; i++) {
        const d = document.createElement('span');
        const s = 5 + Math.random() * 6, a = Math.random() * Math.PI * 2, far = 40 + Math.random() * reach;
        d.style.cssText = `position:fixed;z-index:1950;left:${x}px;top:${y}px;width:${s}px;height:${s * 0.7}px;border-radius:2px;pointer-events:none;background:${colors[i % colors.length]}`;
        document.body.append(d);
        d.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * far}px, ${Math.sin(a) * far + 70}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }],
            { duration: 800 + Math.random() * 600, easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)' }).onfinish = () => d.remove();
    }
};

/* Holiday theme: only loaded while config.js says it's on */
if (window.UMG_FESTIVE) {
    document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: './static/festive.css' }));
    document.body.append(Object.assign(document.createElement('script'), { src: './static/festive.js' }));
}
