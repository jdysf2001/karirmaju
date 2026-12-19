/* =========================================================
   KarirMaju — Dialog "Ganti kata sandi"
   Dipakai di beranda, dashboard perusahaan, dan panel admin.
   Butuh js/db.js. Panggil: KMPassword.open()
   ========================================================= */
(function (global) {
  'use strict';

  const CSS = `
  .kmpw{border:none;padding:0;border-radius:20px;width:min(420px,calc(100vw - 32px));background:var(--surface);color:var(--ink);box-shadow:0 24px 60px rgba(20,33,79,.25)}
  .kmpw::backdrop{background:rgba(14,20,48,.45)}
  .kmpw form{padding:26px 24px 22px;display:grid;gap:14px;font-family:var(--font-body)}
  .kmpw h2{font-family:var(--font-head);font-size:1.3rem;color:var(--heading);margin:0}
  .kmpw .sub{font-size:.85rem;color:var(--muted);margin:-8px 0 2px}
  .kmpw label{display:block;font-size:.82rem;font-weight:600;margin-bottom:6px;color:var(--ink)}
  .kmpw .pwf{position:relative}
  .kmpw input{width:100%;height:44px;border:1px solid var(--line);border-radius:12px;padding:0 44px 0 12px;font:inherit;font-size:.92rem;background:var(--surface);color:var(--ink)}
  .kmpw input:focus{outline:2px solid var(--brand-text);outline-offset:1px;border-color:transparent}
  .kmpw input[aria-invalid="true"]{border-color:var(--red-700)}
  .kmpw .eye{position:absolute;right:6px;top:6px;width:32px;height:32px;border:0;background:none;color:var(--muted);cursor:pointer;border-radius:8px;display:grid;place-items:center}
  .kmpw .eye:hover{color:var(--brand-text)}
  .kmpw .err{font-size:.76rem;color:var(--red-700);margin-top:5px;min-height:0}
  .kmpw .err:empty{display:none}
  .kmpw .hint{font-size:.76rem;color:var(--muted);margin-top:5px}
  .kmpw .msg{font-size:.8rem;padding:10px 12px;border-radius:10px;background:var(--red-50);color:var(--red-700)}
  .kmpw .msg[hidden]{display:none}
  .kmpw .acts{display:flex;gap:10px;justify-content:flex-end;margin-top:4px}
  .kmpw .b{height:42px;padding:0 18px;border-radius:12px;font:600 .88rem/1 var(--font-body);cursor:pointer;border:1px solid var(--line);background:var(--surface);color:var(--ink)}
  .kmpw .b.p{background:var(--brand);border-color:var(--brand);color:#fff}
  .kmpw .b.p:hover{background:var(--brand-strong)}
  .kmpw .b[disabled]{opacity:.6;cursor:default}
  .kmpw .meter{height:4px;border-radius:4px;background:var(--line);margin-top:8px;overflow:hidden}
  .kmpw .meter i{display:block;height:100%;width:0;transition:width .2s,background .2s}`;

  const EYE = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const field = (id, label, ac, extra = '') => `
    <div>
      <label for="${id}">${label}</label>
      <div class="pwf"><input type="password" id="${id}" autocomplete="${ac}" aria-describedby="${id}Err">
        <button type="button" class="eye" data-eye="${id}" aria-label="Tampilkan kata sandi">${EYE}</button></div>
      ${extra}<p class="err" id="${id}Err"></p>
    </div>`;

  let dlg;
  function build() {
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    dlg = document.createElement('dialog');
    dlg.className = 'kmpw';
    dlg.setAttribute('aria-labelledby', 'kmpwTitle');
    dlg.innerHTML = `
      <form novalidate>
        <h2 id="kmpwTitle">Ganti kata sandi</h2>
        <p class="sub" id="kmpwSub"></p>
        ${field('kmpwOld', 'Kata sandi saat ini', 'current-password')}
        ${field('kmpwNew', 'Kata sandi baru', 'new-password', '<div class="meter" aria-hidden="true"><i></i></div><p class="hint">Minimal 8 karakter. Gabungkan huruf, angka, dan simbol.</p>')}
        ${field('kmpwNew2', 'Ulangi kata sandi baru', 'new-password')}
        <p class="msg" id="kmpwMsg" role="alert" hidden></p>
        <div class="acts">
          <button type="button" class="b" data-close>Batal</button>
          <button type="submit" class="b p" id="kmpwSave">Simpan kata sandi</button>
        </div>
      </form>`;
    document.body.appendChild(dlg);

    const q = s => dlg.querySelector(s);
    dlg.addEventListener('click', e => {
      if (e.target === dlg || e.target.closest('[data-close]')) return dlg.close();
      const eye = e.target.closest('[data-eye]');
      if (eye) {
        const inp = q('#' + eye.dataset.eye), show = inp.type === 'password';
        inp.type = show ? 'text' : 'password';
        eye.setAttribute('aria-label', show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
      }
    });
    q('#kmpwNew').addEventListener('input', e => {
      const v = e.target.value;
      const score = (v.length >= 8) + (v.length >= 12) + /[a-z]/.test(v) * /[A-Z]/.test(v) + /\d/.test(v) + /[^A-Za-z0-9]/.test(v);
      const bar = q('.meter i');
      bar.style.width = Math.min(100, score * 20) + '%';
      bar.style.background = score <= 2 ? 'var(--red-700)' : score <= 3 ? 'var(--amber)' : 'var(--green-700)';
    });
    q('form').addEventListener('submit', submit);
  }

  function setErr(id, msg) {
    const inp = dlg.querySelector('#' + id);
    inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
    dlg.querySelector('#' + id + 'Err').textContent = msg || '';
  }
  function showMsg(msg) { const m = dlg.querySelector('#kmpwMsg'); m.textContent = msg || ''; m.hidden = !msg; }

  async function submit(e) {
    e.preventDefault();
    const q = s => dlg.querySelector(s);
    const oldV = q('#kmpwOld').value, newV = q('#kmpwNew').value, new2 = q('#kmpwNew2').value;
    ['kmpwOld', 'kmpwNew', 'kmpwNew2'].forEach(id => setErr(id, '')); showMsg('');
    let bad = null;
    if (!oldV) { setErr('kmpwOld', 'Isi kata sandi saat ini.'); bad = bad || 'kmpwOld'; }
    if (newV.length < 8) { setErr('kmpwNew', 'Kata sandi baru minimal 8 karakter.'); bad = bad || 'kmpwNew'; }
    else if (newV === oldV) { setErr('kmpwNew', 'Kata sandi baru harus berbeda dari yang lama.'); bad = bad || 'kmpwNew'; }
    if (newV.length >= 8 && new2 !== newV) { setErr('kmpwNew2', 'Kata sandi tidak sama.'); bad = bad || 'kmpwNew2'; }
    if (bad) return q('#' + bad).focus();

    const btn = q('#kmpwSave'); btn.disabled = true; btn.textContent = 'Menyimpan…';
    const r = await global.DB.changePassword(oldV, newV);
    btn.disabled = false; btn.textContent = 'Simpan kata sandi';
    if (!r.ok) {
      if (r.field === 'old') { setErr('kmpwOld', r.error); q('#kmpwOld').focus(); }
      else if (r.field === 'new') { setErr('kmpwNew', r.error); q('#kmpwNew').focus(); }
      else showMsg(r.error);
      return;
    }
    dlg.close();
    notify('Kata sandi berhasil diganti');
  }

  let toastFn = null;
  function notify(msg) {
    if (toastFn) return toastFn(msg);
    if (global.Dash && global.Dash.toast) return global.Dash.toast(msg);
    alert(msg);
  }

  global.KMPassword = {
    open(opts = {}) {
      toastFn = opts.toast || null;
      if (!dlg) build();
      const me = global.DB && global.DB.me();
      if (!me) return notify('Silakan masuk terlebih dahulu.');
      dlg.querySelector('form').reset();
      ['kmpwOld', 'kmpwNew', 'kmpwNew2'].forEach(id => { setErr(id, ''); dlg.querySelector('#' + id).type = 'password'; });
      dlg.querySelector('.meter i').style.width = '0';
      showMsg('');
      dlg.querySelector('#kmpwSub').textContent = 'Akun: ' + me.email;
      dlg.showModal();
      setTimeout(() => dlg.querySelector('#kmpwOld').focus(), 30);
    }
  };
})(window);
