(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const jump = (id) => document.getElementById(id)
    .scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' });

  // 헤더: Cradle 페이지는 처음부터 불투명
  const header = $('.hd');
  const alwaysSolid = header.classList.contains('solid');

  // Collections: 스크롤 위치에 맞춰 탭 표시
  const tabs = $$('[data-tab]');
  const markTab = (id) => tabs.forEach((t) => t.setAttribute('aria-current', String(t.dataset.tab === id)));
  tabs.forEach((t) => t.addEventListener('click', () => { markTab(t.dataset.tab); jump(t.dataset.tab); }));

  const onScroll = () => {
    header.classList.toggle('solid', alwaysSolid || window.scrollY > 40);
    if (!tabs.length) return;
    let current = tabs[0].dataset.tab;
    tabs.forEach((t) => {
      if (document.getElementById(t.dataset.tab).getBoundingClientRect().top < window.innerHeight * 0.5) current = t.dataset.tab;
    });
    markTab(current);
  };
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 화면에 들어올 때 떠오르는 효과
  if (window.IntersectionObserver && !calm.matches) {
    const io = new IntersectionObserver((list) => list.forEach((n) => {
      if (!n.isIntersecting) return;
      io.unobserve(n.target);
      n.target.animate(
        [{ opacity: 0, transform: 'translateY(36px)' }, { opacity: 1, transform: 'none' }],
        { duration: 800, easing: 'cubic-bezier(.2,.7,.2,1)' });
    }));
    $$('[data-rv]').forEach((el) => { if (el.getBoundingClientRect().top > window.innerHeight) io.observe(el); });
  }

  // 메인: 의자 슬라이드
  const slides = $$('[data-slide]');
  let index = 0;
  $$('[data-step]').forEach((b) => b.addEventListener('click', () => {
    slides[index].hidden = true;
    index = (index + (b.dataset.step === 'next' ? 1 : slides.length - 1)) % slides.length;
    slides[index].hidden = false;
    $('[data-step=' + b.dataset.step + ']', slides[index]).focus({ preventScroll: true });
  }));

  // Cradle: 직물 색을 누르면 사진에서 해당 쿠션 확대
  const photo = $('#fabric-photo');
  const spots = { Ivory: '20% 36%', Sand: '46% 54%', Mocha: '80% 74%' };
  const swatches = $$('[data-color]');
  swatches.forEach((b) => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    swatches.forEach((x) => x.setAttribute('aria-pressed', String(on && x === b)));
    photo.style.transformOrigin = spots[b.dataset.color];
    photo.style.transform = on ? 'scale(1.9)' : 'scale(1)';
  }));

  // Visit: 예약 양식
  const form = $('#visit-form');
  if (!form) return;
  const f = form.elements;
  const done = $('#visit-done');
  const error = $('#visit-error');
  const picks = $$('[data-pick]');
  const setPick = (b, on) => b.setAttribute('aria-pressed', String(on));
  const showForm = (open) => { form.hidden = !open; done.hidden = open; };

  // visit.html?pick=Cradle 로 들어오면 미리 선택
  const wanted = new URLSearchParams(location.search).get('pick');
  picks.forEach((b) => {
    if (b.dataset.pick === wanted) setPick(b, true);
    b.addEventListener('click', () => { setPick(b, b.getAttribute('aria-pressed') !== 'true'); error.textContent = ''; });
  });
  form.addEventListener('input', () => { error.textContent = ''; });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const date = f.date.value;
    let msg = '';
    if (!f.name.value.trim() || !f.phone.value.trim()) msg = '이름과 연락처를 적어 주세요.';
    else if (!date) msg = '희망 날짜를 골라 주세요.';
    else if (new Date(date + 'T00:00').getDay() === 1) msg = '월요일은 쉽니다. 화~일 중에서 골라 주세요.';
    else if (!f.agree.checked) msg = '개인정보 수집에 동의해 주세요.';
    error.textContent = msg;
    if (msg) return;

    // TODO: 실제 접수를 받으려면 여기서 서버로 전송하세요. 지금은 화면에만 표시됩니다.
    const [, m, d] = date.split('-').map(Number);
    const chosen = picks.filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.pick);
    $('#visit-summary').textContent = `${f.name.value}님, ${m}월 ${d}일 ${f.time.value}` + (chosen.length ? ', ' + chosen.join(' · ') : '');
    showForm(false);
    jump('form');
  });
  $('#visit-edit').addEventListener('click', () => { f.agree.checked = false; showForm(true); });
  $('#repair-button').addEventListener('click', () => {
    showForm(true);
    if (!f.note.value) f.note.value = '수선 문의: ';
    jump('ask');
  });
})();
