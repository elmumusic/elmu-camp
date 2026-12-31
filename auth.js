/* 캘린더·배정·특강 자료를 고칠 때 쓰는 비밀번호 확인. 보기는 누구나, 고치기는 관리자나 선생님 비밀번호가 있어야 해요. */
window.ElmuAuth = (() => {
  'use strict';
  const KA = 'elmu2-tb-key', KT = 'elmu2-tb-tkey';
  const get = k => { try { return localStorage.getItem(k) || sessionStorage.getItem(k) || ''; } catch (e) { return ''; } };
  const put = (k, v, keep) => { try { (keep ? localStorage : sessionStorage).setItem(k, v); } catch (e) {} };
  const del = k => { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch (e) {} };
  let okKey = '', okAt = 0, asking = null;
  function who(key) {
    return new Promise((ok, no) => {
      const cb = 'au' + Math.random().toString(36).slice(2), s = document.createElement('script');
      const done = () => { clearTimeout(t); s.remove(); delete window[cb]; }, t = setTimeout(() => { done(); no(new Error('응답이 늦어요. 잠시 후 다시 해 주세요.')); }, 20000);
      window[cb] = r => { done(); ok(r || {}); }; s.onerror = () => { done(); no(new Error('연결하지 못했어요. 잠시 후 다시 해 주세요.')); };
      s.src = window.ELMU_API + '?' + new URLSearchParams({ action: 'who', key, callback: cb, t: Date.now() }); document.head.appendChild(s);
    });
  }
  function ask(set) {
    if (asking) return asking;
    asking = new Promise(res => {
      const d = document.createElement('dialog'); d.setAttribute('aria-labelledby', 'au-t');
      d.style.cssText = 'border:0;border-radius:18px;padding:22px 24px;width:min(380px,92vw);color:#1f2328;background:#fff;box-shadow:0 24px 60px rgba(20,16,40,.28)';
      const I = 'font:inherit;font-size:16px;width:100%;min-height:46px;border:1px solid #DAE9DF;border-radius:10px;padding:8px 12px;color:inherit;background:#fff';
      d.innerHTML = `<form style="display:grid;gap:12px"><h3 id="au-t" style="font-size:20px">고치려면 비밀번호가 필요해요</h3><p style="margin:0;font-size:14.5px;color:#56695D">${set ? '아직 비밀번호가 없어요. <a href="board.html" target="_blank" rel="noopener" style="color:#0C8553;font-weight:700">캠프 시간표</a>를 열어 관리자 비밀번호를 먼저 정해 주세요.' : '관리자나 선생님 비밀번호를 넣어 주세요. 보기만 할 때는 필요 없어요.'}</p>
<label style="display:grid;gap:4px;font-size:14px;font-weight:700">비밀번호<input type="password" maxlength="60" autocomplete="current-password" style="${I}"></label>
<label style="display:flex;gap:8px;align-items:center;font-size:14.5px"><input type="checkbox" checked style="width:18px;height:18px">이 기기에서 기억하기</label>
<p role="alert" style="margin:0;min-height:22px;font-size:14px;font-weight:700;color:#c4002b"></p>
<div style="display:flex;gap:8px;justify-content:flex-end"><button type="button">취소</button><button type="submit" style="background:#0C8553;color:#fff;border:0;font-weight:700;padding:10px 20px">확인</button></div></form>`;
      const [pw, keep] = d.querySelectorAll('input'), err = d.querySelector('[role=alert]'), go = d.querySelector('[type=submit]');
      let out = ''; const end = v => { out = v; d.close(); };
      d.addEventListener('close', () => { d.remove(); asking = null; res(out); });
      d.querySelector('[type=button]').addEventListener('click', () => end(''));
      d.querySelector('form').addEventListener('submit', async e => {
        e.preventDefault(); e.stopPropagation(); const v = pw.value; if (v.length < 4) { err.textContent = '비밀번호는 4글자 이상이에요.'; return; }
        go.disabled = true; err.textContent = '';
        try {
          const r = await who(v);
          if (r.ok) { put(r.role === 'admin' ? KA : KT, v, keep.checked); okKey = v; okAt = Date.now(); end(v); return; }
          err.textContent = r.need === 'set' ? '관리자 비밀번호를 먼저 정해 주세요.' : '비밀번호가 맞지 않아요.';
        } catch (x) { err.textContent = x.message; }
        go.disabled = false;
      });
      document.body.appendChild(d); d.showModal(); pw.focus();
    });
    return asking;
  }
  // 저장하기 전에 불러요. 맞는 비밀번호를 돌려주고, 취소하면 멈춰요
  async function key() {
    if (okKey && Date.now() - okAt < 600000) return okKey;
    let set = false;
    for (const k of [KA, KT]) { const v = get(k); if (!v) continue; const r = await who(v); if (r.ok) { okKey = v; okAt = Date.now(); return v; } set = r.need === 'set'; del(k); }
    if (!set) set = (await who('')).need === 'set';
    const v = await ask(set); if (!v) throw new Error('비밀번호를 넣어야 저장돼요.'); return v;
  }
  return { key };
})();
