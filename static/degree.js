/* static/degree.js - My Degree page. Data: static/degrees.json (tools/build_degrees.py).
   A course counts toward one requirement only. Requirements the page can't judge
   safely (electives, "any 3000 level course") are set by hand, never assumed. */
(function () {
    'use strict';
    const KEY = 'umg_degree';
    const $ = (id) => document.getElementById(id);
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    let state = { p: '', g: 0, done: [], hrs: {} };
    try {
        const s = JSON.parse(localStorage.getItem(KEY));
        if (s && Array.isArray(s.done)) state = { p: String(s.p || ''), g: Number(s.g) || 0, done: s.done, hrs: s.hrs || {} };
    } catch (e) { /* start fresh */ }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode: lasts for this visit */ } };

    let programs = [], open = new Set(), done = new Set(state.done), prog = null, plan = null;

    const handKey = (y, i) => `${prog.id}|${state.g}|${y}|${i}`;
    const kind = (r) => r.note ? 'note' : r.c ? 'course' : r.k || 'hand';

    // Hours earned on every requirement. Fixed courses claim theirs first, then "one of"
    // choices, then longer lists, so nothing is counted twice.
    function tally() {
        const used = new Set(), got = new Map();
        const take = (codes) => { const c = codes.find(x => done.has(x) && !used.has(x)); if (c) used.add(c); return !!c; };
        const rows = plan.years.flatMap((y, yi) => y.rows.map((r, i) => ({ r, id: `${yi}.${i}`, yi, i })));
        const each = (k, f) => rows.filter(x => kind(x.r) === k).forEach(x => got.set(x.id, f(x)));
        each('course', ({ r }) => {
            if (!r.all) return take(r.c) ? r.h : 0;
            return r.c.every(c => done.has(c) && !used.has(c)) ? (r.c.forEach(c => used.add(c)), r.h) : 0;
        });
        each('one', ({ r }) => r.o.some(o => take(o.c)) ? r.h : 0);
        each('sum', ({ r }) => {
            let h = 0;
            r.o.forEach(o => { if (h < r.h && take(o.c)) h += o.h; });
            return Math.min(h, r.h);
        });
        each('hand', ({ r, yi, i }) => Math.min(r.h, Number(state.hrs[handKey(yi, i)]) || 0));
        return got;
    }

    function courseRow(codes, title, min, note) {
        const winter = codes.find(c => open.has(c));
        const each = codes.map((c, n) => {
            const sub = [n === 0 && min ? `Minimum grade ${esc(min)}` : '', n === 0 && note ? 'Has a note on the official page' : ''].filter(Boolean).join(' · ');
            return `<label><input type="checkbox" data-code="${esc(c)}"${done.has(c) ? ' checked' : ''}><span class="crs-t"><b>${esc(c)}</b>${n === 0 ? esc(title) : ''}${sub ? `<small>${sub}</small>` : ''}</span></label>`;
        });
        return each.map((l, n) => `<div class="crs">${l}${n === 0 && winter ? `<a href="./calendar.html?q=${encodeURIComponent(winter)}" aria-label="Winter 2027 classes for ${esc(winter)}">Winter classes</a>` : ''}</div>`).join('');
    }

    function rowHtml(r, yi, i) {
        const k = kind(r), id = `${yi}.${i}`;
        if (k === 'note') return `<p class="req-note">${esc(r.t)}</p>`;
        const hours = `<span class="req-h" data-h="${id}"></span>`;
        if (k === 'course' && r.c.length === 1) return `<div class="req" data-r="${id}"><div class="req-line"><div style="flex:1">${courseRow(r.c, r.t, r.g, r.n)}</div>${hours}</div></div>`;
        const list = (r.o || []).map(o => o.sub ? `<p class="sub">${esc(o.sub)}</p>` : courseRow(o.c, o.t, o.g, o.n)).join('');
        if (k === 'course') return `<div class="req" data-r="${id}"><div class="req-line"><span class="req-t">${r.all ? 'All of:' : 'One of:'}</span>${hours}</div><div class="opts-list">${courseRow(r.c, r.t, r.g, r.n)}</div></div>`;
        const byHand = k === 'hand' && list ? '<p class="sub">This one has special rules. Tick your courses, then set the hours yourself.</p>' : '';
        const step = k === 'hand' && r.h ? `<span class="stepper"><button type="button" data-step="-1" data-y="${yi}" data-i="${i}" aria-label="Fewer hours: ${esc(r.t)}">&minus;</button><span data-h="${id}"></span><button type="button" data-step="1" data-y="${yi}" data-i="${i}" aria-label="More hours: ${esc(r.t)}">+</button></span>` : hours;
        return `<div class="req" data-r="${id}"><div class="req-line${k === 'hand' ? ' by-hand' : ''}"><span class="req-t">${esc(r.t)}</span>${step}</div>${list ? `<div class="opts-list">${byHand}${list}</div>` : ''}</div>`;
    }

    function draw() {
        prog = programs.find(p => p.id === state.p) || null;
        $('plan').hidden = !prog;
        $('optWrap').hidden = !prog || prog.grids.length < 2;
        if (!prog) return;
        if (!prog.grids[state.g]) state.g = 0;
        plan = prog.grids[state.g];
        $('opt').innerHTML = prog.grids.map((g, i) => `<option value="${i}"${i === state.g ? ' selected' : ''}>${esc(g.name)}</option>`).join('');
        $('official').href = prog.url;
        $('years').innerHTML = plan.years.map((y, yi) =>
            `<section class="cal-card yr" data-y="${yi}"><div class="yr-head"><h2>${esc(y.y)}</h2><span></span></div>${y.rows.map((r, i) => rowHtml(r, yi, i)).join('')}</section>`).join('');
        update();
    }

    function update() {
        const got = tally();
        let all = 0, have = 0;
        const next = [];
        plan.years.forEach((y, yi) => {
            let ya = 0, yh = 0;
            y.rows.forEach((r, i) => {
                if (r.note) return;
                const id = `${yi}.${i}`, h = got.get(id) || 0, need = r.h || 0;
                ya += need; yh += h;
                const box = document.querySelector(`[data-r="${id}"]`), label = document.querySelector(`[data-h="${id}"]`);
                box.classList.toggle('done', need > 0 ? h >= need : !!r.c && r.c.some(c => done.has(c)));
                label.textContent = kind(r) === 'hand' || kind(r) === 'sum' ? `${h} / ${need} h` : h >= need && need ? 'Done' : `${need} h`;
                if (kind(r) === 'hand' && need) {
                    box.querySelector('[data-step="-1"]').disabled = h <= 0;
                    box.querySelector('[data-step="1"]').disabled = h >= need;
                }
                if (kind(r) === 'course' && h < need) { const c = r.c.find(x => open.has(x) && !done.has(x)); if (c && !next.includes(c)) next.push(c); }
            });
            const card = document.querySelector(`.yr[data-y="${yi}"]`);
            card.classList.toggle('done', ya > 0 && yh >= ya);
            card.querySelector('.yr-head span').textContent = `${yh} / ${ya} h`;
            all += ya; have += yh;
        });
        document.querySelectorAll('[data-code]').forEach(b => { b.checked = done.has(b.dataset.code); b.closest('.crs').classList.toggle('done', b.checked); });
        $('hrsDone').textContent = have;
        $('hrsAll').textContent = all;
        $('hrsLeft').textContent = have >= all ? 'Everything is ticked!' : `${all - have} left`;
        $('hrsFill').style.transform = `scaleX(${all ? have / all : 0})`;
        $('next').hidden = !next.length;
        $('nextList').innerHTML = next.slice(0, 8).map(c => `<a href="./calendar.html?q=${encodeURIComponent(c)}">${esc(c)}</a>`).join('');
        return have >= all;
    }

    function celebrate() {
        const r = $('degBar').getBoundingClientRect();
        if (window.UMGBurst) window.UMGBurst(r.left + r.width / 2, r.top + 20);
    }
    const keep = () => { state.done = [...done]; save(); };
    $('prog').addEventListener('change', (e) => { state.p = e.target.value; state.g = 0; save(); draw(); });
    $('opt').addEventListener('change', (e) => { state.g = Number(e.target.value); save(); draw(); });
    $('hideDone').addEventListener('change', (e) => $('years').classList.toggle('hide-done', e.target.checked));
    $('years').addEventListener('change', (e) => {
        const c = e.target.dataset.code;
        if (!c) return;
        if (e.target.checked) done.add(c); else done.delete(c);
        keep();
        if (update() && e.target.checked) celebrate();
    });
    $('years').addEventListener('click', (e) => {
        const b = e.target.closest('[data-step]');
        if (!b) return;
        const { y, i } = b.dataset, r = plan.years[y].rows[i], k = handKey(y, i);
        state.hrs[k] = Math.max(0, Math.min(r.h, (Number(state.hrs[k]) || 0) + 3 * Number(b.dataset.step)));
        save();
        if (update() && b.dataset.step === '1') celebrate();
    });
    $('resetDeg').addEventListener('click', () => {
        if (!confirm('Clear everything you ticked, in every program?')) return;
        done.clear(); state.hrs = {}; keep(); draw();
    });

    fetch('./static/degrees.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => {
        programs = d.programs;
        open = new Set(d.meta.open);
        const groups = { 'Four-year Major': /Major$/, Honours: /Honours$/, 'General degree': /^General/, Minor: /Minor$/ };
        $('prog').insertAdjacentHTML('beforeend', Object.entries(groups).map(([g, re]) =>
            `<optgroup label="${g}">${programs.filter(p => re.test(p.name)).map(p => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}</optgroup>`).join(''));
        $('prog').value = programs.some(p => p.id === state.p) ? state.p : '';
        $('degMsg').textContent = '';
        draw();
    }).catch(err => { console.error(err); $('degMsg').textContent = "Couldn't load the programs. Refresh the page to try again."; });
})();
