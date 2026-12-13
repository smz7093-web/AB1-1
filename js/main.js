/* =========================================================
   장상민 포트폴리오 — main.js
   모든 기능은 같은 흐름을 따른다:
     사용자 이벤트 → 상태(state) 변경 → render 함수가 DOM 업데이트
   ========================================================= */

// ---------- 설정값 (README에 명시) ----------
const CONFIG = {
  githubUser: 'smz7093-web',
  navScrollThreshold: 60, // 이 값(px) 이상 스크롤하면 네비게이션 배경 변경
  scrollTopThreshold: 300, // 이 값(px) 이상 스크롤하면 '맨 위로' 버튼 표시
  revealThreshold: 0.2, // 요소가 20% 보이면 등장 애니메이션
  themeStorageKey: 'portfolio-theme',
  repoCacheKey: 'portfolio-repos-v2', // 정렬 기준이 바뀌어 이전 캐시를 쓰지 않도록 키를 올림
  repoCacheMinutes: 10, // 레이트 리밋(시간당 60회)을 아끼기 위한 세션 캐시
};

// ---------- 공통 유틸 ----------
const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

// API에서 받은 문자열을 innerHTML에 넣기 전에 이스케이프한다
const escapeHtml = (value = '') =>
  String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char]);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================
   1. 다크 모드
   클릭 → state.theme 변경 → renderTheme() → localStorage 저장
   ========================================================= */
const themeToggle = $('.theme-toggle');
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

const themeState = {
  // 저장된 값이 있으면 그것을, 없으면 시스템 설정을 따른다 (보너스: prefers-color-scheme)
  theme: localStorage.getItem(CONFIG.themeStorageKey) || (systemDark.matches ? 'dark' : 'light'),
};

const renderTheme = () => {
  const { theme } = themeState;
  const isDark = theme === 'dark';
  document.documentElement.setAttribute('data-theme', theme);
  themeToggle.setAttribute('aria-pressed', String(isDark));
  themeToggle.setAttribute('aria-label', isDark ? '라이트 모드로 전환' : '다크 모드로 전환');
};

const setTheme = (theme, { save = true } = {}) => {
  themeState.theme = theme;
  if (save) localStorage.setItem(CONFIG.themeStorageKey, theme);
  renderTheme();
};

themeToggle.addEventListener('click', () => {
  setTheme(themeState.theme === 'dark' ? 'light' : 'dark');
});

// 사용자가 직접 고른 적이 없을 때만 시스템 설정 변경을 따라간다
systemDark.addEventListener('change', (event) => {
  if (!localStorage.getItem(CONFIG.themeStorageKey)) {
    setTheme(event.matches ? 'dark' : 'light', { save: false });
  }
});

renderTheme();

/* =========================================================
   2. 햄버거 메뉴
   클릭 → menuState.isOpen 변경 → renderMenu()
   ========================================================= */
const navToggle = $('.nav__toggle');
const navMenu = $('.nav__menu');
const navLinks = $$('.nav__link');

const menuState = { isOpen: false };

const renderMenu = () => {
  const { isOpen } = menuState;
  navMenu.classList.toggle('active', isOpen);
  navToggle.classList.toggle('active', isOpen);
  navToggle.setAttribute('aria-expanded', String(isOpen));
  navToggle.setAttribute('aria-label', isOpen ? '메뉴 닫기' : '메뉴 열기');
};

const setMenuOpen = (isOpen) => {
  menuState.isOpen = isOpen;
  renderMenu();
};

navToggle.addEventListener('click', () => setMenuOpen(!menuState.isOpen));

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuState.isOpen) {
    setMenuOpen(false);
    navToggle.focus();
  }
});

// 메뉴 바깥을 누르면 닫는다
document.addEventListener('click', (event) => {
  if (menuState.isOpen && !event.target.closest('.nav')) setMenuOpen(false);
});

/* =========================================================
   3. 부드러운 스크롤
   앵커 클릭 → 기본 이동 막기 → 해당 섹션으로 smooth 이동
   ========================================================= */
$$('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const targetId = link.getAttribute('href');
    const target = targetId === '#' ? null : $(targetId);
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    history.pushState(null, '', targetId);
    setMenuOpen(false);
  });
});

/* =========================================================
   4. 스크롤: 네비게이션 배경 + 맨 위로 버튼
   scroll → scrollState 변경 → renderScroll()
   ========================================================= */
const header = $('.site-header');
const scrollTopButton = $('.scroll-top');

const scrollState = { isScrolled: false, showTopButton: false };

const renderScroll = () => {
  const { isScrolled, showTopButton } = scrollState;

  if (isScrolled) {
    header.classList.add('is-scrolled');
  } else {
    header.classList.remove('is-scrolled');
  }

  if (showTopButton) {
    scrollTopButton.classList.add('is-visible');
  } else {
    scrollTopButton.classList.remove('is-visible');
  }
};

const handleScroll = () => {
  const { scrollY } = window;
  const next = {
    isScrolled: scrollY >= CONFIG.navScrollThreshold,
    showTopButton: scrollY >= CONFIG.scrollTopThreshold,
  };
  // 값이 바뀌었을 때만 DOM을 건드린다
  if (next.isScrolled !== scrollState.isScrolled || next.showTopButton !== scrollState.showTopButton) {
    Object.assign(scrollState, next);
    renderScroll();
  }
};

window.addEventListener('scroll', handleScroll, { passive: true });
handleScroll();

scrollTopButton.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  history.pushState(null, '', location.pathname + location.search);
});

/* =========================================================
   5. 스크롤 애니메이션 (Intersection Observer)
   ========================================================= */
const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      target.classList.add('is-visible');
      observer.unobserve(target); // 한 번 나타나면 관찰 종료
    });
  },
  { threshold: CONFIG.revealThreshold }
);

$$('.reveal').forEach((element) => revealObserver.observe(element));

// 현재 보고 있는 섹션의 메뉴를 강조한다
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      navLinks.forEach((link) => {
        link.classList.toggle('is-current', link.getAttribute('href') === `#${target.id}`);
      });
    });
  },
  { rootMargin: '-45% 0px -50% 0px' }
);

$$('main section[id]').forEach((section) => sectionObserver.observe(section));

/* =========================================================
   6. 타이핑 효과 (보너스)
   ========================================================= */
const typingTarget = $('.hero__typing');
const phrases = [
  '빈집을 숙소로 고칩니다.',
  '공사비를 숫자로 계산합니다.',
  '그 과정을 웹으로 만듭니다.',
];

const startTyping = () => {
  if (prefersReducedMotion) {
    typingTarget.textContent = phrases[0];
    return;
  }

  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  const tick = () => {
    const phrase = phrases[phraseIndex];
    charIndex += isDeleting ? -1 : 1;
    typingTarget.textContent = phrase.slice(0, charIndex);

    let delay = isDeleting ? 45 : 110;
    if (!isDeleting && charIndex === phrase.length) {
      isDeleting = true;
      delay = 1800; // 다 쓴 뒤 잠깐 멈춤
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      delay = 400;
    }
    setTimeout(tick, delay);
  };

  tick();
};

startTyping();

/* =========================================================
   7. GitHub 프로젝트 (fetch + async/await)
   요청 → status: loading → success | empty | error → renderProjects()
   필터 클릭 → filter 변경 → renderProjects()
   ========================================================= */
const repoFilters = $('.repo-filters');
const repoStatus = $('.repo-status');
const repoGrid = $('.repo-grid');

const NO_LANGUAGE = '기타';

const projectState = {
  status: 'idle', // idle | loading | success | empty | error
  repos: [],
  filter: '전체',
  errorMessage: '',
};

const setProjectState = (patch) => {
  Object.assign(projectState, patch);
  renderProjects();
};

const formatDate = (isoString) =>
  new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'short', day: 'numeric' }).format(
    new Date(isoString)
  );

// 저장소 객체 하나 → 카드 HTML (구조분해 할당 + 템플릿 리터럴)
const createRepoCard = ({ name, description, htmlUrl, homepage, language, stars, forks, pushedAt }) => {
  const langClass = `lang-${(language || 'none').toLowerCase().replace(/[^a-z0-9]/g, '')}`;
  return `
    <article class="repo-card">
      <h4 class="repo-card__title">
        <a href="${escapeHtml(htmlUrl)}" target="_blank" rel="noopener">${escapeHtml(name)}</a>
      </h4>
      <p class="repo-card__desc">${escapeHtml(description || '설명이 아직 없습니다.')}</p>
      <ul class="repo-card__meta">
        <li class="repo-card__lang ${langClass}">${escapeHtml(language || NO_LANGUAGE)}</li>
        <li><span aria-hidden="true">★</span> <span class="sr-only">스타</span>${stars}</li>
        <li><span aria-hidden="true">⑂</span> <span class="sr-only">포크</span>${forks}</li>
        <li>${formatDate(pushedAt)} 작업</li>
      </ul>
      ${homepage ? `<a class="repo-card__home" href="${escapeHtml(homepage)}" target="_blank" rel="noopener">사이트 보기 →</a>` : ''}
    </article>
  `;
};

const renderFilters = () => {
  const { repos, filter, status } = projectState;
  if (status !== 'success') {
    repoFilters.innerHTML = '';
    return;
  }

  // 언어별 개수 세기 → 많이 쓴 언어 순으로 정렬
  const counts = repos.reduce((acc, { language }) => {
    const key = language || NO_LANGUAGE;
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  const languages = Object.entries(counts).sort(([, a], [, b]) => b - a);

  const buttons = [['전체', repos.length], ...languages].map(
    ([label, count]) => `
      <button class="filter-button ${label === filter ? 'is-active' : ''}" type="button"
        data-filter="${escapeHtml(label)}" aria-pressed="${label === filter}">
        ${escapeHtml(label)}<span class="filter-button__count">${count}</span>
      </button>`
  );
  repoFilters.innerHTML = buttons.join('');
};

const renderProjects = () => {
  const { status, repos, filter, errorMessage } = projectState;
  renderFilters();

  if (status === 'loading') {
    repoGrid.innerHTML = '';
    repoStatus.innerHTML = `
      <div class="state">
        <div class="spinner" aria-hidden="true"></div>
        <p class="state__title">프로젝트를 불러오는 중...</p>
      </div>`;
    return;
  }

  if (status === 'error') {
    repoGrid.innerHTML = '';
    repoStatus.innerHTML = `
      <div class="state state--error">
        <p class="state__title">프로젝트를 불러올 수 없습니다.</p>
        <p>${escapeHtml(errorMessage)}</p>
        <button class="button button--primary retry-button" type="button">다시 시도</button>
      </div>`;
    return;
  }

  // filter 메서드로 선택된 언어의 저장소만 남긴다
  const visibleRepos = repos.filter(
    ({ language }) => filter === '전체' || (language || NO_LANGUAGE) === filter
  );

  if (status === 'empty' || visibleRepos.length === 0) {
    repoGrid.innerHTML = '';
    repoStatus.innerHTML = `
      <div class="state">
        <p class="state__title">표시할 프로젝트가 없습니다.</p>
        <p>공개 저장소가 생기면 이곳에 자동으로 나타납니다.</p>
      </div>`;
    return;
  }

  repoStatus.innerHTML = '';
  // map 메서드로 데이터 배열 → HTML 문자열 배열
  repoGrid.innerHTML = visibleRepos.map(createRepoCard).join('');
};

// GitHub API 응답을 화면에 필요한 모양으로 바꾼다
const toRepo = ({
  name,
  description,
  html_url: htmlUrl,
  homepage,
  language,
  stargazers_count: stars,
  forks_count: forks,
  pushed_at: pushedAt, // 마지막으로 코드를 올린(push) 시각
  fork,
}) => ({ name, description, htmlUrl, homepage, language, stars, forks, pushedAt, fork });

// 최근에 작업한(push한) 저장소가 앞에 오도록 정렬 (원본 배열은 그대로 둔다)
const byRecentWork = (a, b) => new Date(b.pushedAt) - new Date(a.pushedAt);

const readCache = () => {
  try {
    const cached = JSON.parse(sessionStorage.getItem(CONFIG.repoCacheKey));
    if (cached && Date.now() - cached.savedAt < CONFIG.repoCacheMinutes * 60 * 1000) return cached.repos;
  } catch {
    // 캐시가 깨졌으면 무시하고 새로 요청한다
  }
  return null;
};

const writeCache = (repos) => {
  sessionStorage.setItem(CONFIG.repoCacheKey, JSON.stringify({ savedAt: Date.now(), repos }));
};

// 상태 UI를 확인하기 위한 데모 모드: ?demo=loading | error | empty
const demoMode = new URLSearchParams(location.search).get('demo');

const fetchRepos = async ({ useCache = true } = {}) => {
  setProjectState({ status: 'loading', errorMessage: '' });

  if (demoMode === 'loading') return;
  if (demoMode === 'empty') {
    setProjectState({ status: 'empty', repos: [] });
    return;
  }

  const cached = useCache && !demoMode ? readCache() : null;
  if (cached) {
    setProjectState({ status: cached.length ? 'success' : 'empty', repos: cached, filter: '전체' });
    return;
  }

  try {
    if (demoMode === 'error') throw new Error('데모 모드: 일부러 만든 오류입니다.');

    const response = await fetch(
      `https://api.github.com/users/${CONFIG.githubUser}/repos?sort=pushed&per_page=100`,
      { headers: { Accept: 'application/vnd.github+json' } }
    );

    if (!response.ok) {
      // 403/429: 인증 없이 시간당 60회 제한에 걸린 경우
      if (response.status === 403 || response.status === 429) {
        const reset = Number(response.headers.get('x-ratelimit-reset'));
        const resetText = reset
          ? `${new Date(reset * 1000).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })} 이후`
          : '잠시 후';
        throw new Error(`GitHub API 요청 한도를 넘었습니다. ${resetText} 다시 시도해 주세요.`);
      }
      throw new Error(`GitHub 서버가 오류를 돌려주었습니다. (HTTP ${response.status})`);
    }

    const data = await response.json();
    const repos = data
      .map(toRepo)
      .filter(({ fork }) => !fork) // 포크한 저장소는 제외
      .sort(byRecentWork);
    writeCache(repos);

    setProjectState({ status: repos.length ? 'success' : 'empty', repos, filter: '전체' });
  } catch (error) {
    const message =
      error instanceof TypeError ? '네트워크 연결을 확인해 주세요.' : error.message;
    setProjectState({ status: 'error', errorMessage: message });
  }
};

// 이벤트 위임: 동적으로 만든 버튼도 부모 하나에서 처리한다
repoFilters.addEventListener('click', (event) => {
  const button = event.target.closest('.filter-button');
  if (!button) return;
  setProjectState({ filter: button.dataset.filter });
});

repoStatus.addEventListener('click', (event) => {
  if (event.target.closest('.retry-button')) fetchRepos({ useCache: false });
});

fetchRepos();

/* =========================================================
   8. 문의 폼 유효성 검사
   input → formState.values 변경 → validate → renderFieldErrors()
   submit → preventDefault → 전체 검사 → 성공 메시지
   ========================================================= */
const form = $('.contact-form');
const successMessage = $('.form-success');
const fieldNames = ['name', 'email', 'message'];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const formState = {
  values: { name: '', email: '', message: '' },
  errors: { name: '', email: '', message: '' },
  touched: { name: false, email: false, message: false },
  submitted: false,
};

const validators = {
  name: (value) => (value.trim() ? '' : '이름을 입력해 주세요.'),
  email: (value) => {
    if (!value.trim()) return '이메일을 입력해 주세요.';
    return EMAIL_PATTERN.test(value.trim()) ? '' : '이메일 형식이 올바르지 않습니다. 예: name@example.com';
  },
  message: (value) => {
    if (!value.trim()) return '메시지를 입력해 주세요.';
    return value.trim().length >= 10 ? '' : '메시지를 10자 이상 입력해 주세요.';
  },
};

const renderFieldError = (field) => {
  const input = form.elements[field];
  const errorElement = $(`#${field}-error`);
  const error = formState.errors[field];
  const show = Boolean(error) && formState.touched[field];

  errorElement.textContent = show ? error : '';
  input.closest('.form-field').classList.toggle('has-error', show);
  input.setAttribute('aria-invalid', String(show));
};

const renderForm = () => {
  fieldNames.forEach(renderFieldError);
  successMessage.textContent = formState.submitted
    ? '감사합니다! 입력이 모두 확인되었습니다. 이 폼은 실제로 전송되지 않으니, 답장이 필요하면 이메일이나 전화로 연락해 주세요.'
    : '';
};

const validateField = (field) => {
  formState.errors[field] = validators[field](formState.values[field]);
};

fieldNames.forEach((field) => {
  const input = form.elements[field];

  input.addEventListener('input', ({ target }) => {
    formState.values[field] = target.value;
    formState.submitted = false;
    validateField(field);
    renderForm();
  });

  // 입력을 마치고 떠날 때부터 에러를 보여준다
  input.addEventListener('blur', () => {
    formState.touched[field] = true;
    validateField(field);
    renderForm();
  });
});

form.addEventListener('submit', (event) => {
  event.preventDefault();

  fieldNames.forEach((field) => {
    formState.values[field] = form.elements[field].value;
    formState.touched[field] = true;
    validateField(field);
  });

  const firstInvalid = fieldNames.find((field) => formState.errors[field]);
  if (firstInvalid) {
    formState.submitted = false;
    renderForm();
    form.elements[firstInvalid].focus();
    return;
  }

  // 성공: 폼을 비우고 상태를 초기화한다
  form.reset();
  fieldNames.forEach((field) => {
    formState.values[field] = '';
    formState.touched[field] = false;
    formState.errors[field] = '';
  });
  formState.submitted = true;
  renderForm();
});

/* ---------- 9. 기타 ---------- */
$('.current-year').textContent = new Date().getFullYear();
