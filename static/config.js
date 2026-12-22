/* static/config.js - public site configuration.
   Everything here is public by design: the publishable key only grants what
   the database's row-level security allows. Never put a secret key here. */
window.UMG_CONFIG = {
    // Server-run game (answers checked by the server). false = the classic
    // in-browser game, which is what the live site uses until launch.
    // For testing, add ?server=1 (or ?server=0) to the play page URL.
    serverGame: true,

    supabaseUrl: 'https://notsgakxgnkgcrlvnduw.supabase.co',
    supabaseKey: 'sb_publishable_A9huMQ7O27LZTi-GiXtFzg_-fVqO1H7',

    // Cloudflare Turnstile SITE key (public). The SECRET key goes only in
    // Supabase: Authentication > Bot and Abuse Protection. Empty = no bot check.
    turnstileSiteKey: '0x4AAAAAAFWURn9KzuU00-d9',

    // Phase 4 switches
    accounts: true,      // account page: email-code sign-in, username, UM verification, deletion
    leaderboard: true,   // ranked leaderboard page

    // Holiday theme (static/festive.js): on until this day, Winnipeg time. Then it isn't even loaded.
    festiveUntil: '2027-01-05'
};
window.UMG_FESTIVE = Date.now() < Date.parse(window.UMG_CONFIG.festiveUntil + 'T00:00:00-06:00');
