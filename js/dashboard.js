/* =========================================================
   KarirMaju — Kerangka dashboard bersama (Perusahaan & Admin)
   Menyediakan: sidebar + routing #hash, gerbang akses per role,
   toast, dialog konfirmasi, ikon, dan format angka/tanggal.
   ========================================================= */
(function (global) {
  'use strict';

  const $  = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num = n => String(n).replace('.', ',');
  const DAY = 86400000;

  const fmt = {
    gaji: j => `Rp ${num(j.gajiMin)}–${num(j.gajiMax)} jt`,
    ipk: n => n == null ? '–' : Number(n).toFixed(2).replace('.', ','),
    date: d => new Date(d).toLocaleDateString('id-ID', { day:'numeric', month:'short', year:'numeric' }),
    ago(d) {
      const n = Math.round((Date.now() - new Date(d)) / DAY);
      return n <= 0 ? 'hari ini' : n === 1 ? 'kemarin' : `${n} hari lalu`;
    },
    left(d) {
      const n = Math.round((new Date(d) - Date.now()) / DAY);
      return n < 0 ? 'Sudah ditutup' : n === 0 ? 'Tutup hari ini' : `Tutup dalam ${n} hari`;
    },
    n: v => Number(v || 0).toLocaleString('id-ID'),
    initials: name => String(name).replace(/^(PT|CV|KAP)\s+/i, '').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?'
  };

  const STATUS = {
    job:     { pending:'Menunggu review', active:'Tayang', rejected:'Ditolak', closed:'Ditutup', expired:'Kedaluwarsa' },
    company: { pending:'Menunggu verifikasi', active:'Aktif', suspended:'Ditangguhkan' },
    user:    { active:'Aktif', blocked:'Diblokir' },
    app:     { sent:'Baru', reviewed:'Ditinjau', interview:'Wawancara', accepted:'Diterima', rejected:'Tidak lolos', withdrawn:'Dibatalkan' }
  };
  const jobStatus = j => (j.status === 'active' && DB.isExpired(j)) ? 'expired' : j.status;
  const badge = (kind, s) => `<span class="badge b-${s}">${STATUS[kind][s] || s}</span>`;

  const P = 'width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  const ICON = {
    home:`<svg ${P}><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg>`,
    briefcase:`<svg ${P}><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/></svg>`,
    plus:`<svg ${P}><path d="M12 5v14M5 12h14"/></svg>`,
    building:`<svg ${P}><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h.01M15 7h.01M9 11h.01M15 11h.01M9 15h.01M15 15h.01M10 21v-3h4v3"/></svg>`,
    users:`<svg ${P}><circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 9M22 21a7 7 0 0 0-4-6.3"/></svg>`,
    check:`<svg ${P}><path d="M5 12l5 5 9-10"/></svg>`,
    shield:`<svg ${P}><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>`,
    list:`<svg ${P}><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>`,
    book:`<svg ${P}><path d="M4 4h10a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M4 16a4 4 0 0 1 4-4h10"/></svg>`,
    eye:`<svg ${P}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>`,
    click:`<svg ${P}><path d="M7 17L17 7M8 7h9v9"/></svg>`,
    bookmark:`<svg ${P}><path d="M6 3h12v18l-6-4-6 4z"/></svg>`,
    edit:`<svg ${P}><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>`,
    trash:`<svg ${P}><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>`,
    x:`<svg ${P}><path d="M6 6l12 12M18 6L6 18"/></svg>`,
    out:`<svg ${P}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>`,
    lock:`<svg ${P}><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
    globe:`<svg ${P}><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>`,
    menu:`<svg ${P}><path d="M4 7h16M4 12h16M4 17h16"/></svg>`,
    info:`<svg ${P}><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>`,
    alert:`<svg ${P}><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/></svg>`,
    star:`<svg ${P}><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z"/></svg>`,
    search:`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>`,
    sun:`<svg class="sun" ${P}><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`,
    moon:`<svg class="moon" ${P}><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>`,
    reset:`<svg ${P}><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`,
    inbox:`<svg ${P}><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z"/></svg>`,
    mail:`<svg ${P}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>`,
    phone:`<svg ${P}><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>`
  };

  /* ---------- Toast ---------- */
  let toastEl, toastTimer;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.append(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  /* ---------- Dialog konfirmasi ---------- */
  function confirmBox({ title, message, ok = 'Ya, lanjutkan', danger = false, input = null }) {
    return new Promise(resolve => {
      const d = document.createElement('dialog');
      d.innerHTML = `<form class="dlg" method="dialog" novalidate>
        <h2>${esc(title)}</h2>
        <p class="sub" style="margin-bottom:${input ? '14px' : '0'}">${esc(message)}</p>
        ${input ? `<div class="f"><label for="cbIn">${esc(input.label)}</label><textarea class="textarea" id="cbIn" placeholder="${esc(input.placeholder || '')}" required></textarea><p class="err" id="cbErr"></p></div>` : ''}
        <div class="form-actions" style="margin-top:22px">
          <button type="button" class="btn btn-ghost" value="no">Batal</button>
          <button type="submit" class="btn ${danger ? 'btn-danger' : 'btn-navy'}" value="yes">${esc(ok)}</button>
        </div></form>`;
      document.body.append(d);
      const finish = v => { d.close(); d.remove(); resolve(v); };
      $('[value="no"]', d).onclick = () => finish(input ? null : false);
      d.addEventListener('cancel', e => { e.preventDefault(); finish(input ? null : false); });
      d.addEventListener('click', e => { if (e.target === d) finish(input ? null : false); });
      $('form', d).addEventListener('submit', e => {
        e.preventDefault();
        if (input) {
          const v = $('#cbIn', d).value.trim();
          if (v.length < 5) { $('#cbIn', d).setAttribute('aria-invalid', 'true'); $('#cbErr', d).textContent = 'Tulis alasan minimal 5 karakter.'; return; }
          return finish(v);
        }
        finish(true);
      });
      d.showModal();
      (input ? $('#cbIn', d) : $('[value="yes"]', d)).focus();
    });
  }

  /* ---------- Gerbang akses ---------- */
  function renderGate(cfg) {
    const me = DB.me();
    const demo = DB.demoRoles().includes(cfg.role);
    document.body.innerHTML = `<main class="gate"><div class="card">
      <a href="index.html" class="logo"><span class="logo-mark">K</span>KarirMaju</a>
      <h1>Khusus ${esc(DB.ROLE_LABEL[cfg.role].toLowerCase())}</h1>
      <p>${me
        ? `Kamu sedang masuk sebagai <strong>${esc(me.name)}</strong> (${esc(DB.ROLE_LABEL[me.role])}). Halaman ini hanya bisa dibuka oleh akun ${esc(DB.ROLE_LABEL[cfg.role].toLowerCase())}.`
        : `Masuk dengan akun ${esc(DB.ROLE_LABEL[cfg.role].toLowerCase())} untuk membuka halaman ini.`}</p>
      <div class="actions">
        ${me ? '' : '<a class="btn btn-navy btn-block" href="index.html?masuk=1">Masuk dengan email</a>'}
        ${demo ? `<button class="btn ${me ? 'btn-navy' : 'btn-ghost'} btn-block" id="gateDemo">Masuk dengan akun demo ${esc(DB.ROLE_LABEL[cfg.role].toLowerCase())}</button>` : ''}
        ${cfg.role === 'company' ? '<a class="btn btn-ghost btn-block" href="index.html?daftar=perusahaan">Daftarkan perusahaan baru</a>' : ''}
        <a class="btn btn-ghost btn-block" href="${me ? esc(DB.HOME[me.role]) : 'index.html'}">${me ? 'Kembali ke halamanku' : 'Kembali ke beranda'}</a>
      </div>
    </div></main>`;
    if (demo) $('#gateDemo').onclick = async e => {
      e.currentTarget.disabled = true;
      const r = await DB.demoLogin(cfg.role);
      if (r.ok) location.reload(); else { e.currentTarget.disabled = false; toast(r.error); }
    };
  }

  /* ---------- Kerangka aplikasi ---------- */
  let cfg, current;
  async function start(config) {
    cfg = config;
    document.body.innerHTML = '<div class="loading" role="status"><span>Memuat data…</span></div>';
    DB.onError(msg => toast(msg));
    await DB.ready;
    const me = DB.me();
    if (!me || me.role !== cfg.role) return renderGate(cfg);

    document.body.innerHTML = `
      <a class="sr-only" href="#content">Langsung ke konten</a>
      <div class="app">
        <aside class="side" id="side" aria-label="Navigasi dashboard">
          <a href="index.html" class="logo" title="Ke halaman utama"><span class="logo-mark">K</span>KarirMaju</a>
          <span class="side-role">${esc(cfg.roleTag)}</span>
          <nav class="side-nav" id="sideNav"></nav>
          <div class="side-foot">
            <a class="side-link" href="index.html" target="_blank" rel="noopener">${ICON.globe}Lihat situs publik</a>
            <div class="side-user"><span class="av round" id="sideAv"></span><div><strong id="sideName"></strong><small id="sideSub"></small></div></div>
            <button class="side-link" id="passBtn" type="button">${ICON.lock}Ganti kata sandi</button>
            <button class="side-link danger" id="logoutBtn" type="button">${ICON.out}Keluar</button>
          </div>
        </aside>
        <div class="scrim" id="scrim"></div>
        <div class="main">
          <header class="topbar">
            <button class="icon-btn menu-btn" id="menuBtn" type="button" aria-label="Buka menu" aria-controls="side" aria-expanded="false">${ICON.menu}</button>
            <h1 id="pageTitle"></h1>
            <span class="spacer"></span>
            <div id="topActions" style="display:flex;gap:8px;align-items:center"></div>          </header>
          <main class="content" id="content" tabindex="-1"></main>
        </div>
      </div>`;

    $('#passBtn').onclick = () => { setSide(false); global.KMPassword && global.KMPassword.open({ toast }); };
    $('#logoutBtn').onclick = async () => { await DB.logout(); toast('Kamu sudah keluar'); setTimeout(() => location.href = 'index.html', 400); };
    const side = $('#side'), scrim = $('#scrim'), menuBtn = $('#menuBtn');
    const setSide = open => { side.classList.toggle('open', open); scrim.classList.toggle('show', open); menuBtn.setAttribute('aria-expanded', open); };
    menuBtn.onclick = () => setSide(!side.classList.contains('open'));
    scrim.onclick = () => setSide(false);
    $('#sideNav').addEventListener('click', e => { if (e.target.closest('a')) setSide(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setSide(false); });

    addEventListener('hashchange', route);
    // Sinkron realtime: perubahan dari pengguna lain / tab lain langsung tampil
    DB.onChange(live);
    refreshChrome();
    route();
  }

  function live(info) {
    if (info.kind === 'reloading') return;
    const me = DB.me();
    if (!me || me.role !== cfg.role) return location.reload();   // keluar / diblokir / role berubah
    refreshChrome();
    // Jangan gambar ulang saat pengguna sedang mengisi form atau membuka dialog
    const a = document.activeElement;
    const editing = document.querySelector('dialog[open]') || (a && a.matches('input, textarea, select') && $('#content').contains(a));
    if (editing || info.countersOnly && current !== 'ringkasan') return;
    const y = scrollY; route(); scrollTo(0, y);
  }

  function refreshChrome() {
    const me = DB.me();
    $('#sideAv').textContent = fmt.initials(me.name);
    $('#sideName').textContent = me.name;
    $('#sideSub').textContent = cfg.userSub ? cfg.userSub(me) : me.email;
    $('#sideNav').innerHTML = cfg.nav.map(n => {
      if (n.section) return `<div class="side-label">${esc(n.section)}</div>`;
      const b = n.badge ? n.badge() : 0;
      return `<a href="#${n.id}" data-view="${n.id}">${ICON[n.icon]}<span>${esc(n.label)}</span>${b ? `<span class="badge plain">${b}</span>` : ''}</a>`;
    }).join('');
    $$('#sideNav a').forEach(a => { if (a.dataset.view === current) a.setAttribute('aria-current', 'page'); });
  }

  function route() {
    const views = cfg.nav.filter(n => n.id);
    const [id, param] = (location.hash.slice(1) || views[0].id).split('/');
    const view = views.find(v => v.id === id) || views[0];
    current = view.id;
    $$('#sideNav a').forEach(a => a.dataset.view === current ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    $('#pageTitle').textContent = view.title || view.label;
    $('#topActions').innerHTML = '';
    const el = $('#content');
    el.innerHTML = '<div class="view"></div>';
    cfg.render(view.id, el.firstElementChild, param);
    document.title = `${view.label} · ${cfg.titleSuffix}`;
    scrollTo(0, 0);
  }

  function refresh() { refreshChrome(); route(); }
  function go(hash) { if (location.hash === '#' + hash) route(); else location.hash = hash; }

  global.Dash = { $, $$, esc, fmt, ICON, STATUS, badge, jobStatus, toast, confirm: confirmBox, start, refresh, refreshChrome, go };
})(window);
