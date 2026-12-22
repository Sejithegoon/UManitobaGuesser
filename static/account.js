/* static/account.js - account page: email-code sign-in, username, UM verification,
   personal bests, sign-out and deletion. All rules are enforced on the server. */
(function () {
    'use strict';
    const api = window.UMGApi;
    const $ = (id) => document.getElementById(id);
    const states = ['stLoading', 'stOff', 'stSignIn', 'stUsername', 'stAccount'];
    let pendingEmail = '';
    let pendingMode = 'signin';

    function show(id) { states.forEach(s => { $(s).hidden = s !== id; }); }
    function msg(text, kind) { const m = $('msg'); m.textContent = text || ''; m.className = 'acct-msg' + (kind ? ' ' + kind : ''); }
    function busy(btn, on, label) {
        if (!btn) return;
        if (on) { btn.dataset.label = btn.textContent; btn.textContent = label || 'Please wait…'; btn.disabled = true; }
        else { btn.textContent = btn.dataset.label || btn.textContent; btn.disabled = false; }
    }

    // Every button that talks to the server: show progress, report any error, restore the button
    async function attempt(btn, label, work) {
        busy(btn, true, label);
        try { await work(); }
        catch (err) { msg(explain(err), 'err'); }
        busy(btn, false);
    }
    function onSubmit(formId, btnId, label, work) {
        $(formId).addEventListener('submit', (e) => { e.preventDefault(); attempt($(btnId), label, work); });
    }

    const FRIENDLY = {
        email_address_not_authorized: "Sign-in emails aren't switched on for everyone yet. Please try again soon.",
        over_email_send_rate_limit: 'Too many emails just now. Please wait a minute and try again.',
        over_request_rate_limit: 'Too many attempts. Please wait a minute and try again.',
        otp_expired: 'That code has expired or is wrong. Request a new one.',
        captcha_failed: "The bot check didn't pass. Refresh the page and try again.",
        not_eligible: 'Use a @myumanitoba.ca or @umanitoba.ca address.',
        already_verified: "You're already verified.",
        rate_limited: "You've asked for a lot of codes. Please try again in an hour.",
        wrong_code: "That code isn't right. Check it and try again.",
        expired: 'That code has expired. Send a new one.',
        too_many_attempts: 'Too many wrong tries. Send a new code.',
        no_request: 'Send a code first.',
        email_in_use: 'That university email is already linked to another account.',
        email_not_configured: "University verification emails aren't switched on yet. Please try again soon.",
        email_failed: "We couldn't send the email. Please try again.",
        reauth_required: 'For safety, confirm with a fresh code first.',
        not_configured: "University verification isn't set up yet."
    };
    function explain(err) {
        const key = err && (err.reason || err.code || err.error_code);
        if (key && FRIENDLY[key]) return FRIENDLY[key];
        const m = String((err && err.message) || '');
        if (/not authorized/i.test(m)) return FRIENDLY.email_address_not_authorized;
        if (/expired|invalid/i.test(m)) return FRIENDLY.otp_expired;
        if (/captcha/i.test(m)) return FRIENDLY.captcha_failed;
        if (/rate limit|too many/i.test(m)) return FRIENDLY.over_request_rate_limit;
        return 'Something went wrong. Please try again.';
    }

    // ---------- Render ----------
    // note: a message to keep on screen, such as "You're verified!"
    async function render(note, kind) {
        msg(note, kind);
        if (!api || !api.accounts) { show('stOff'); return; }
        let session, profile;
        try {
            session = await api.auth.session();
            if (!session || session.user.is_anonymous) {
                show('stSignIn');
                $('acctSub').textContent = 'Sign in with a one-time code. No password needed.';
                return;
            }
            // Ask for the scores at the same time as the profile, not after it
            renderBests();
            renderGames();
            profile = await api.auth.profile();
        } catch (e) {
            $('stLoading').hidden = true;
            if (!note) msg("Couldn't load your account. Check your connection and refresh the page.", 'err');
            return;
        }
        if (!profile) {
            show('stUsername');
            $('acctSub').textContent = 'Almost done: choose the name other players will see.';
            $('username').focus();
            return;
        }
        show('stAccount');
        $('acctSub').textContent = 'You are signed in.';
        $('acctName').textContent = profile.username;
        $('acctEmail').textContent = session.user.email || '';
        $('rename').value = profile.username;
        $('umBadge').hidden = !profile.is_um_verified;
        $('umPanel').hidden = !!profile.is_um_verified;
    }

    function modeLabel(g, unit) {
        const d = g.difficulty[0].toUpperCase() + g.difficulty.slice(1);
        return `${d} · ${g.rounds_planned ? g.rounds_planned + ' ' + unit : 'Unlimited'}`;
    }
    function gameRow(g, i, showRank) {
        const max = (g.rounds_planned || g.rounds_completed) * 5000;
        const when = new Date(g.finished_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        return `<li>${showRank ? `<span class="g-rank">${['🥇', '🥈', '🥉'][i] || (i + 1) + '.'}</span>` : ''}` +
            `<span class="g-main"><strong>${Number(g.total_score).toLocaleString()}</strong><span class="muted"> / ${max.toLocaleString()}</span>` +
            `${g.is_ranked ? ' <span class="badge sm">Ranked</span>' : ''}<br><span class="muted">${modeLabel(g, 'rds')} · ${when}</span></span></li>`;
    }
    // Empty lists go back to the page's own text, so one account never shows another's games
    const EMPTY = { recent: $('recent').innerHTML, top: $('top').innerHTML, bests: $('bests').innerHTML };
    function fill(id, rows, html) { $(id).innerHTML = rows && rows.length ? html(rows) : EMPTY[id]; }
    const gameList = (ranked) => (rows) => `<ol class="game-list">${rows.map((g, i) => gameRow(g, i, ranked)).join('')}</ol>`;
    const bestsTable = (rows) => '<table class="acct-table"><thead><tr><th>Mode</th><th>Best</th><th>Ranked best</th><th>Games</th></tr></thead><tbody>' +
        rows.map(r => `<tr><td>${modeLabel(r, 'rounds')}</td><td>${Number(r.best_score).toLocaleString()}</td><td>${r.ranked_best == null ? '—' : Number(r.ranked_best).toLocaleString()}</td><td>${r.games_played}</td></tr>`).join('') +
        '</tbody></table>';

    async function renderGames() {
        try {
            const [recent, top] = await Promise.all([api.auth.recentGames(), api.auth.topGames()]);
            fill('recent', recent, gameList(false));
            fill('top', top, gameList(true));
        } catch (e) { /* history is optional */ }
    }
    async function renderBests() {
        try { fill('bests', await api.auth.myBests(), bestsTable); } catch (e) { /* bests are optional */ }
    }

    // ---------- Sign in ----------
    onSubmit('emailForm', 'emailBtn', 'Sending…', async () => {
        const email = $('email').value.trim();
        msg('');
        pendingMode = await api.auth.sendCode(email);
        pendingEmail = email;
        $('codeEmail').textContent = email;
        $('emailForm').hidden = true;
        $('codeForm').hidden = false;
        $('code').value = '';
        $('code').focus();
        msg('Code sent. Check your inbox.', 'ok');
    });

    onSubmit('codeForm', 'codeBtn', 'Checking…', async () => {
        await api.auth.verifyCode(pendingEmail, $('code').value.replace(/\D/g, ''), pendingMode);
        $('codeForm').hidden = true;
        $('emailForm').hidden = false;
        await render();
    });

    $('changeEmail').addEventListener('click', () => {
        $('codeForm').hidden = true;
        $('emailForm').hidden = false;
        msg('');
    });

    // ---------- Username ----------
    const NAME_HINT = {
        ok: '✓ Available',
        taken: 'That name is taken.',
        reserved: "That name can't be used.",
        invalid: '3–20 letters, numbers or underscores only.'
    };
    const NAME_RULES = $('nameHint').textContent;
    let nameTimer;
    $('username').addEventListener('input', () => {
        clearTimeout(nameTimer);
        const v = $('username').value.trim();
        nameTimer = setTimeout(async () => {
            if (!v) { $('nameHint').textContent = NAME_RULES; return; }
            try { $('nameHint').textContent = NAME_HINT[await api.auth.usernameAvailable(v)] || ''; } catch (e) { /* hint only */ }
        }, 300);
    });

    async function saveName(input, btn, hintEl) {
        const name = input.value.trim();
        busy(btn, true, 'Saving…');
        try {
            const r = await api.auth.usernameAvailable(name);
            if (r === 'ok') { await api.auth.saveUsername(name); return true; }
            hintEl.textContent = NAME_HINT[r] || '';
        } catch (err) {
            hintEl.textContent = /duplicate|unique/i.test(err.message) ? NAME_HINT.taken : explain(err);
        } finally { busy(btn, false); }
        return false;
    }

    $('nameForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (await saveName($('username'), $('nameBtn'), $('nameHint'))) render();
    });

    $('renameForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (await saveName($('rename'), e.submitter, $('renameHint'))) { $('renameHint').textContent = '✓ Saved'; render(); }
    });

    // ---------- UM verification ----------
    onSubmit('umEmailForm', 'umEmailBtn', 'Sending…', async () => {
        msg('');
        await api.auth.umStart($('umEmail').value.trim());
        $('umEmailForm').hidden = true;
        $('umCodeForm').hidden = false;
        $('umCode').focus();
        msg('Code sent to your university email. It expires in 15 minutes.', 'ok');
    });

    onSubmit('umCodeForm', 'umCodeBtn', 'Verifying…', async () => {
        try { await api.auth.umConfirm($('umCode').value.trim()); }
        catch (err) {
            // This code can't work any more: go back to asking for a new one
            if (['expired', 'too_many_attempts', 'email_in_use', 'no_request'].includes(err.reason)) {
                $('umCodeForm').hidden = true;
                $('umEmailForm').hidden = false;
            }
            throw err;
        }
        await render("🎉 You're verified! Your 5, 10 and 20-round games now count on the leaderboard.", 'ok');
    });

    // ---------- Sign out / delete ----------
    $('signOutBtn').addEventListener('click', () => attempt($('signOutBtn'), 'Signing out…', async () => {
        await api.auth.signOut();
        await render();
    }));

    $('deleteStart').addEventListener('click', () => {
        if (!window.confirm('Delete your account and all your scores? This cannot be undone.')) return;
        attempt($('deleteStart'), 'Sending code…', async () => {
            pendingEmail = (await api.auth.session()).user.email;
            await api.auth.sendCode(pendingEmail);   // fresh sign-in code proves it's really you
            $('deleteForm').hidden = false;
            $('deleteCode').focus();
            msg('We emailed you a code to confirm.', 'ok');
        });
    });

    onSubmit('deleteForm', 'deleteBtn', 'Deleting…', async () => {
        await api.auth.verifyCode(pendingEmail, $('deleteCode').value.replace(/\D/g, ''), 'signin');
        await api.auth.deleteAccount();
        $('deleteForm').hidden = true;
        await render('Your account and all its data have been deleted.', 'ok');
    });

    render();
})();
