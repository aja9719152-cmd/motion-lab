/* 모션 실습실 공통 기능: 상단 바 · 저장 · 복사 · 팝업 · 폭죽 · 영상 자리 */
(function(){
  const KEY = 'motionlab.v1';
  const PAGES = [
    {id:'intro', href:'intro.html', label:'도입'},
    {id:'step1', href:'step1.html', label:'1단계'},
    {id:'step2', href:'step2.html', label:'2단계'},
    {id:'step3', href:'step3.html', label:'3단계'},
    {id:'resources', href:'resources.html', label:'자료실'},
  ];
  const AI = window.ML_CONTENT ? window.ML_CONTENT.AI : {claude:'https://claude.ai/new', gemini:'https://gemini.google.com/app'};

  /* ---------- 저장 (안 되는 환경에서도 페이지는 동작) ---------- */
  let mem = {};
  function load(){ try{ const s = localStorage.getItem(KEY); if(s) mem = JSON.parse(s) || {}; }catch(e){} return mem; }
  function save(){ try{ localStorage.setItem(KEY, JSON.stringify(mem)); }catch(e){} }
  load();
  const ML = window.ML = {
    get(k, d){ return k in mem ? mem[k] : d; },
    set(k, v){ mem[k] = v; save(); },
    isDone(id){ return !!(mem.done && mem.done[id]); },
    markDone(id){ mem.done = mem.done || {}; if(!mem.done[id]){ mem.done[id] = true; save(); } renderProgress(); updateNav(); },
    reset(){ mem = {}; save(); try{ localStorage.removeItem(KEY); }catch(e){} location.reload(); },
    resetStep(id){
      (STEP_KEYS[id] || []).forEach(k => delete mem[k]);
      if(mem.done) delete mem.done[id];
      save(); location.reload();
    },
  };
  /* 단계별로 지울 저장값 */
  const STEP_KEYS = {
    step1: ['plan', 'visual', 'motion', 's1open', 'moodTouched'],
    step2: ['applied'],
    step3: ['s3', 'rmOpt', 'rmDone'],
  };
  const STEP_NAME = {intro:'도입', step1:'1단계', step2:'2단계', step3:'3단계'};

  /* 초기화 확인 팝업 (브라우저 확인 창 대신) */
  window.askReset = function(id){
    const one = id && STEP_NAME[id];
    openModal(one ? `${STEP_NAME[id]} 다시 하기` : '처음부터 다시 하기', `
      <p style="font-size:17px">${one ? `<b>${STEP_NAME[id]}</b>에서 고른 것·입력한 것·완료 체크를 지워요. 다른 단계는 그대로예요.` : '모든 단계의 <b>완료 체크, 고른 것, 입력한 것</b>을 전부 지우고 처음 상태로 돌아가요.'}</p>
      <p class="note">AI 채팅 창의 대화는 지워지지 않아요. 새로 시작하려면 AI 창에서도 「새 채팅」을 여세요.</p>
      <div class="row"><button class="btn accent" type="button" id="doReset">${one ? '이 단계 지우기' : '전부 지우기'}</button><button class="btn ghost" type="button" onclick="closeModal()">취소</button></div>`,
      body => body.querySelector('#doReset').addEventListener('click', () => one ? ML.resetStep(id) : ML.reset()));
  };

  /* ---------- 상단 바 ---------- */
  function buildTop(){
    const page = document.body.dataset.page;
    const top = document.createElement('header');
    top.className = 'topbar';
    top.innerHTML = `
      <div class="wrap">
        <a class="logo" href="index.html"><i aria-hidden="true"></i>모션 실습실</a>
        <nav class="steps-nav" aria-label="단계">
          ${PAGES.map(p => `<a href="${p.href}" data-id="${p.id}" ${p.id===page?'aria-current="page"':''}>${p.label}</a>`).join('')}
        </nav>
        <div class="ai-btns">
          <a href="${AI.claude}" target="_blank" rel="noopener">Claude 열기 ↗</a>
          <a href="${AI.gemini}" target="_blank" rel="noopener">Gemini 열기 ↗</a>
        </div>
      </div>
      <div class="progress" aria-hidden="true"><span></span></div>`;
    document.body.prepend(top);
    updateNav(); renderProgress();
  }
  function updateNav(){
    document.querySelectorAll('.steps-nav a').forEach(a => a.classList.toggle('done', ML.isDone(a.dataset.id)));
  }
  function renderProgress(){
    const ids = ['intro','step1','step2','step3'];
    const n = ids.filter(id => ML.isDone(id)).length;
    const bar = document.querySelector('.progress span');
    if(bar) requestAnimationFrame(() => bar.style.width = (n / ids.length * 100) + '%');
  }

  /* ---------- 알림 ---------- */
  let toastEl, toastT;
  window.toast = function(msg){
    if(!toastEl){ toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role','status'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), 2600);
  };

  /* ---------- 복사 ---------- */
  window.copyText = async function(text, btn){
    let ok = false;
    try{ await navigator.clipboard.writeText(text); ok = true; }
    catch(e){
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position='fixed'; ta.style.opacity='0';
      document.body.appendChild(ta); ta.select();
      try{ ok = document.execCommand('copy'); }catch(_){}
      ta.remove();
    }
    if(btn){
      const old = btn.dataset.label || btn.textContent; btn.dataset.label = old;
      btn.textContent = ok ? '복사됨 ✓' : '직접 선택해서 복사하세요'; btn.classList.add('copied');
      setTimeout(() => { btn.textContent = old; btn.classList.remove('copied'); }, 1800);
    }
    if(ok) toast('복사했어요! AI 창에 붙여넣고(Ctrl+V) 보내세요');
    return ok;
  };
  /* <div class="copy" data-copy> 안의 pre 를 복사 */
  document.addEventListener('click', e => {
    const b = e.target.closest('.copy-btn');
    if(!b) return;
    const box = b.closest('.copy');
    const pre = box && box.querySelector('pre');
    if(pre) copyText(pre.innerText.trim(), b);
  });
  window.copyBox = function(title, text, id){
    return `<div class="copy"${id?` id="${id}"`:''}><div class="copy-bar"><b>${title}</b><button class="btn small accent copy-btn" type="button">복사</button></div><pre>${esc(text)}</pre></div>`;
  };
  const esc = window.esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  /* ---------- 효과 샘플 (VLAB 코드 예시, examples/fx.html?n=번호) ---------- */
  window.fxFrame = function(n, label, big){
    return `<iframe src="examples/fx.html?n=${n}" title="${esc(label || n)} 예시" ${big ? '' : 'loading="lazy" tabindex="-1" aria-hidden="true" style="pointer-events:none"'}></iframe>`;
  };

  /* ---------- 눈누 웹폰트: 붙여넣은 @font-face 를 페이지에 적용하고 글꼴 이름을 돌려줌 ---------- */
  window.applyNoonnu = function(code){
    let st = document.getElementById('noonnuStyle');
    if(!st){ st = document.createElement('style'); st.id = 'noonnuStyle'; document.head.appendChild(st); }
    const ok = /@font-face/i.test(code || '');
    st.textContent = ok ? code : '';
    const m = ok && code.match(/font-family\s*:\s*['"]?([^;'"]+)['"]?/i);
    return m ? m[1].trim() : '';
  };
  /* 눈누 고르기 상자 (1·3단계 공통) */
  window.noonnuBox = function(id){
    const N = window.ML_CONTENT.NOONNU;
    return `<div class="card" id="${id}" style="display:flex;flex-direction:column;gap:10px">
      <div class="row" style="justify-content:space-between"><b>🔤 눈누에서 내 글꼴 고르기 <span class="note">(선택)</span></b>
        <a class="btn small accent" href="${N.url}" target="_blank" rel="noopener">눈누 열기 ↗</a></div>
      <ol class="do" style="font-size:15px">
        <li>눈누 미리보기 칸에 <b>내 가게 이름</b>을 쳐 보고 마음에 드는 글꼴 누르기</li>
        <li><b>사용 범위</b>에서 「영상」이 ○(허용)인지 확인</li>
        <li>「웹폰트로 사용」의 코드(<code>@font-face {…}</code>)를 통째로 복사 → 아래에 붙여넣기</li>
      </ol>
      <details><summary class="note" style="cursor:pointer">어떤 글꼴을 찾아볼까? (느낌별 추천)</summary>
        <ul style="margin:8px 0 0;padding-left:1.2em;font-size:14.5px">${N.picks.map(p => `<li><b>${p.feel}</b> — ${p.names} <span class="note">(${p.fit})</span></li>`).join('')}</ul></details>
      <details><summary class="note" style="cursor:pointer">복사할 코드는 이렇게 생겼어요 (예시)</summary>
        <pre style="margin:8px 0 0;padding:10px 12px;border-radius:10px;background:var(--soft);font:12.5px/1.5 ui-monospace,Consolas,monospace;white-space:pre-wrap">@font-face {
    font-family: 'BMJUA';
    src: url('https://fastly.jsdelivr.net/gh/projectnoonnu/noonfonts_one@1.0/BMJUA.woff') format('woff');
    font-weight: normal;
    font-style: normal;
}</pre>
        <p class="note" style="margin-top:6px">눈누 글꼴 페이지의 「웹폰트로 사용」 상자 안 글자를 통째로 복사하면 돼요. 몰라도 괜찮아요. 비워 두면 위에서 고른 글씨 느낌으로 만들어요.</p></details>
      <textarea class="nn-code" placeholder="여기에 눈누에서 복사한 코드를 붙여넣으세요 (Ctrl+V) · 비워 둬도 돼요" style="width:100%;min-height:84px;padding:10px 12px;border-radius:12px;border:1.5px solid var(--line);background:var(--paper);font:13px/1.5 ui-monospace,Consolas,monospace;color:inherit;resize:vertical"></textarea>
      <span class="note nn-state"></span>
    </div>`;
  };

  /* ---------- 팝업 ---------- */
  let modal, lastFocus;
  window.openModal = function(title, html, onOpen){
    if(!modal){
      modal = document.createElement('div'); modal.className = 'modal';
      modal.innerHTML = `<div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="mTitle">
        <div class="modal-head"><h3 id="mTitle"></h3><button class="modal-x" type="button" aria-label="닫기">×</button></div>
        <div class="modal-body"></div></div>`;
      document.body.appendChild(modal);
      modal.addEventListener('click', e => { if(e.target === modal || e.target.closest('.modal-x')) closeModal(); });
      document.addEventListener('keydown', e => { if(e.key === 'Escape' && modal.classList.contains('open')) closeModal(); });
    }
    lastFocus = document.activeElement;
    modal.querySelector('#mTitle').textContent = title;
    const body = modal.querySelector('.modal-body'); body.innerHTML = html;
    modal.classList.add('open'); document.body.style.overflow = 'hidden';
    hookVideos(body);
    setTimeout(() => modal.querySelector('.modal-x').focus(), 50);
    if(onOpen) onOpen(body);
  };
  window.closeModal = function(){
    if(!modal) return;
    modal.classList.remove('open'); document.body.style.overflow = '';
    modal.querySelectorAll('video').forEach(v => v.pause());
    if(lastFocus) lastFocus.focus();
  };
  /* data-modal="템플릿id" 버튼 → <template id> 내용을 팝업으로 */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-modal]');
    if(!b) return;
    const t = document.getElementById(b.dataset.modal);
    if(t) openModal(t.dataset.title || b.textContent.trim(), t.innerHTML);
  });

  /* ---------- 폭죽 ---------- */
  window.confetti = function(big){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){ return; }
    const c = document.createElement('canvas');
    c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:300';
    document.body.appendChild(c);
    const ctx = c.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2);
    const W = c.width = innerWidth * dpr, H = c.height = innerHeight * dpr;
    const colors = ['#E2553A','#F2B731','#2F9E6B','#3B82F6','#E9DCC8','#F5B4B8'];
    const N = big ? 220 : 70, parts = [];
    const origins = big ? [[.15,.95],[.85,.95],[.5,.6]] : [[.5,.75]];
    for(let i = 0; i < N; i++){
      const o = origins[i % origins.length];
      const a = -Math.PI/2 + (Math.random() - .5) * (big ? 1.4 : 1.8);
      const sp = (big ? 16 : 11) * (0.55 + Math.random() * 0.6) * dpr;
      parts.push({x:o[0]*W, y:o[1]*H, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp, r:(4+Math.random()*5)*dpr,
        rot:Math.random()*6, vr:(Math.random()-.5)*.4, col:colors[i%colors.length], shape:i%3});
    }
    const t0 = performance.now(), life = big ? 3200 : 2000;
    (function frame(t){
      const k = (t - t0) / life;
      ctx.clearRect(0,0,W,H);
      parts.forEach(p => {
        p.vy += .35*dpr; p.vx *= .985; p.vy *= .985; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        ctx.save(); ctx.globalAlpha = Math.max(0, 1 - Math.max(0, k - .6) / .4);
        ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col;
        if(p.shape === 0) ctx.fillRect(-p.r, -p.r/2, p.r*2, p.r);
        else if(p.shape === 1){ ctx.beginPath(); ctx.arc(0,0,p.r*.7,0,7); ctx.fill(); }
        else { ctx.beginPath(); ctx.moveTo(0,-p.r); ctx.lineTo(p.r,p.r); ctx.lineTo(-p.r,p.r); ctx.fill(); }
        ctx.restore();
      });
      if(k < 1) requestAnimationFrame(frame); else c.remove();
    })(t0);
  };

  /* ---------- 영상 자리: 파일이 없으면 안내 표시 ---------- */
  function hookVideos(root){
    (root || document).querySelectorAll('.media video[data-src]').forEach(v => {
      if(v.dataset.hooked) return; v.dataset.hooked = '1';
      const box = v.closest('.media');
      const showPh = () => {
        if(box.querySelector('.ph')) return;
        v.style.display = 'none';
        const ph = document.createElement('div'); ph.className = 'ph';
        ph.innerHTML = `<b>${esc(v.dataset.label || '예시 영상')}</b><span>영상 들어갈 자리</span><span>videos/${esc(v.dataset.src.split('/').pop())}</span>`;
        box.appendChild(ph);
      };
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'metadata';
      v.addEventListener('error', showPh);
      v.src = v.dataset.src + (v.hasAttribute('data-autoplay') ? '' : '#t=0.8');   // 재생 전에도 첫 장면이 보이게
      if(v.hasAttribute('data-autoplay')) v.play().catch(()=>{});
    });
  }
  window.hookVideos = hookVideos;
  /* 카드에 마우스를 올리면 재생 */
  document.addEventListener('mouseover', e => {
    const card = e.target.closest('[data-hoverplay]'); if(!card) return;
    const v = card.querySelector('video'); if(v && v.paused) v.play().catch(()=>{});
  });
  document.addEventListener('mouseout', e => {
    const card = e.target.closest('[data-hoverplay]'); if(!card || card.contains(e.relatedTarget)) return;
    const v = card.querySelector('video'); if(v && !v.hasAttribute('data-autoplay')) v.pause();
  });

  /* ---------- 스크롤 진입 효과 ---------- */
  function reveal(){
    const els = document.querySelectorAll('.reveal');
    if(!('IntersectionObserver' in window)){ els.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver(es => es.forEach(en => { if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } }), {threshold:.12});
    els.forEach(e => io.observe(e));
  }
  window.refreshReveal = reveal;

  document.addEventListener('DOMContentLoaded', () => {
    buildTop(); hookVideos(); reveal();
    const f = document.createElement('footer');
    const page = document.body.dataset.page, stepBtn = STEP_KEYS[page] ? `<button class="btn small ghost" type="button" id="resetStep">↺ ${STEP_NAME[page]} 다시 하기</button>` : '';
    f.innerHTML = `<div class="row" style="justify-content:center;margin-bottom:10px">${stepBtn}<button class="btn small ghost" type="button" id="resetAll">⟲ 처음부터 다시 (전체 지우기)</button></div>모션 실습실 · 코드 모션그래픽 3단계 실습`;
    document.body.appendChild(f);
    f.querySelector('#resetAll').addEventListener('click', () => askReset());
    const rs = f.querySelector('#resetStep'); if(rs) rs.addEventListener('click', () => askReset(page));
  });
})();
