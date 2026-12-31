/* 저장 서버 주소예요. 구글 Apps Script 를 웹 앱으로 배포한 뒤 받은 주소(…/exec)를 아래 따옴표 안에 붙여 넣어요.
   이 컴퓨터에서 시험할 때(localhost)는 주소와 상관없이 시험 서버를 써요. */
window.ELMU_SERVER = 'https://script.google.com/macros/s/AKfycbztcg5AALuKDwAoFiR6kCUpVbpM8tveGP8zpHICfJo_qn3TI0nyKQDTLJ5P4VQZRW1f/exec';
window.ELMU_API = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? location.origin + '/api' : window.ELMU_SERVER;
if (!window.ELMU_API) {
  document.addEventListener('DOMContentLoaded', () => { const b = document.createElement('div'); b.setAttribute('role', 'alert'); b.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99;background:#c4002b;color:#fff;padding:12px 16px;font:600 15px/1.5 sans-serif;text-align:center'; b.textContent = '저장 서버가 아직 연결되지 않았어요. config.js 에 서버 주소를 넣어 주세요.'; document.body.appendChild(b); });
}
