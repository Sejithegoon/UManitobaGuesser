/* static/leaderboard.js - ranked leaderboard (scores come straight from the server) */
(function () {
    'use strict';
    const api = window.UMGApi;
    const $ = (id) => document.getElementById(id);
    const filter = { board: 'ranked', difficulty: 'easy', rounds: 5, period: 'all' };
    const RANKED_NOTE = 'Best ranked game per player. Only UM-verified accounts compete.';
    const CTA_RANKED = document.querySelector('#lbCta p').innerHTML;
    const DAILY_NOTE = 'Same 5 photos for everyone today. Players with an account are listed; resets at midnight (Winnipeg).';

    function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
    function when(ts) { return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }); }
    const medal = (n) => ({ 1: '🥇', 2: '🥈', 3: '🥉' }[n] || n);

    const muted = (text) => `<p class="muted">${text}</p>`;

    function table(rows, max, daily) {
        const row = (r) => `<tr${r.is_me ? ' class="me"' : ''}><td class="lb-rank">${medal(Number(r.rank))}</td>` +
            `<td>${esc(r.username)}${daily && r.is_verified ? ' <span class="badge sm" title="UM-verified">UM</span>' : ''}${r.is_me ? ' <span class="badge sm">You</span>' : ''}</td>` +
            `<td><strong>${Number(r.score).toLocaleString()}</strong> <span class="muted">/ ${max.toLocaleString()}</span></td>` +
            `${daily ? '' : `<td class="muted">${when(r.achieved_at)}</td>`}</tr>`;
        return `<table class="acct-table lb-table"><thead><tr><th>#</th><th>Player</th><th>Score</th>${daily ? '' : '<th>Date</th>'}</tr></thead>` +
            `<tbody>${rows.map(row).join('')}</tbody></table>`;
    }

    async function rankedBoard() {
        const max = filter.rounds * 5000;
        const rows = await api.leaderboard(filter.difficulty, filter.rounds, filter.period);
        if (!rows || !rows.length) return '<p class="lb-empty">No ranked games here yet. Be the first! 🦬</p>';
        return table(rows, max, false);
    }

    // Today's Daily Challenge: players with an account, one attempt each
    async function dailyBoard() {
        const [status, rows] = await Promise.all([api.dailyStatus(), api.dailyLeaderboard()]);
        const head = `<p class="lb-daily-head"><strong>Daily #${status.number}</strong> · ${Number(status.players).toLocaleString()} played today · ` +
            `<a href="./play.html?mode=daily">${status.played ? 'You played today' : 'Play today’s challenge'}</a></p>`;
        if (!rows || !rows.length) return head + '<p class="lb-empty">No one with an account has finished today’s challenge yet. Be the first! 🦬</p>';
        return head + table(rows, 25000, true);
    }

    let latest = 0;
    async function load() {
        const mine = ++latest, daily = filter.board === 'daily', body = $('lbBody');
        $('rankedFilters').hidden = daily;
        document.querySelector('.lb .updated').textContent = daily ? DAILY_NOTE : RANKED_NOTE;
        // The sign-up prompt matches the board: daily needs an account, ranked needs UM verification
        $('lbCta').querySelector('p').innerHTML = daily
            ? 'Create a free account and pick a username. Your Daily Challenge scores then show up here every day.'
            : CTA_RANKED;
        if (!api || !api.leaderboardEnabled) { body.innerHTML = muted('The leaderboard is coming soon.'); return; }

        body.innerHTML = muted('Loading…');
        let html;
        try { html = await (daily ? dailyBoard() : rankedBoard()); }
        catch (err) {
            console.error(err);
            html = muted(`Couldn’t load ${daily ? 'today’s board' : 'the leaderboard'}. Please refresh.`);
        }
        if (mine === latest) body.innerHTML = html;   // else a newer choice has overtaken this reply
    }

    function wire(groupId, key, cast) {
        $(groupId).addEventListener('click', (e) => {
            const b = e.target.closest('button[data-v]');
            if (!b) return;
            [...$(groupId).children].forEach(x => x.classList.toggle('on', x === b));
            filter[key] = cast ? cast(b.dataset.v) : b.dataset.v;
            load();
        });
    }
    wire('fDiff', 'difficulty');
    wire('fRounds', 'rounds', Number);
    wire('fPeriod', 'period');
    wire('fBoard', 'board');
    // The click loads the daily board itself
    if (new URLSearchParams(location.search).get('board') === 'daily') $('fBoard').querySelector('[data-v="daily"]').click();
    else load();

    // Hide the call-to-action for players who are already verified
    (async () => {
        try {
            if (!api || !api.accounts) return;
            const s = await api.auth.session();
            if (s && !s.user.is_anonymous) {
                const p = await api.auth.profile();
                if (p && p.is_um_verified) $('lbCta').hidden = true;
            }
        } catch (e) { /* optional */ }
    })();
})();
