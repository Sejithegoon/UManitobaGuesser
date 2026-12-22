/* static/visit.js - counts visits. A visit covers every tab and ends after 30
   minutes away; refreshing or opening more tabs is still the same visit.
   Sends only: which page, whether a visit just started, and whether it's this
   browser's first. No cookies, no ids. The database keeps daily totals.
   To leave your own device out: open any page with ?count=off (?count=on undoes it). */
(function () {
    'use strict';
    const cfg = window.UMG_CONFIG;
    const KEY = 'umg_visit', OFF_KEY = 'umg_nocount', AWAY_MS = 30 * 60 * 1000;
    if (!cfg || !cfg.supabaseUrl || cfg.visitCounter === false) return;

    let start, first;
    try {
        const choice = new URLSearchParams(location.search).get('count');
        if (choice === 'off' || choice === 'on') {
            if (choice === 'off') localStorage.setItem(OFF_KEY, '1'); else localStorage.removeItem(OFF_KEY);
            alert(choice === 'off' ? 'Visits from this browser are no longer counted.' : 'Visits from this browser are counted again.');
        }
        if (localStorage.getItem(OFF_KEY)) return;
        // Search engines, link previews and local testing aren't visitors
        if (navigator.webdriver || /bot|crawl|spider|slurp|preview|lighthouse|headless/i.test(navigator.userAgent)) return;
        if (!/(^|\.)umanitobaguesser\.ca$/.test(location.hostname)) return;

        const last = Number(localStorage.getItem(KEY));
        first = !last;
        start = first || Date.now() - last > AWAY_MS;
        localStorage.setItem(KEY, String(Date.now()));
    } catch (e) { return; }   // storage blocked: skip rather than count every page

    const page = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') || 'index';
    const send = () => fetch(`${cfg.supabaseUrl}/rest/v1/rpc/track_page`, {
        method: 'POST',
        keepalive: true,
        headers: { apikey: cfg.supabaseKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_page: page, p_visit: start, p_new: first })
    }).catch(() => { /* offline: not worth retrying */ });

    if ('requestIdleCallback' in window) requestIdleCallback(send, { timeout: 4000 });
    else setTimeout(send, 1500);

    // Still here: keep the visit going. Coming back to an old tab after 30 minutes is a new one.
    const stillHere = () => {
        if (document.hidden) return;
        try {
            const last = Number(localStorage.getItem(KEY));
            localStorage.setItem(KEY, String(Date.now()));
            if (Date.now() - last > AWAY_MS) { start = true; first = false; send(); }
        } catch (e) { /* storage blocked */ }
    };
    document.addEventListener('visibilitychange', stillHere);
    setInterval(stillHere, 60 * 1000);
})();
