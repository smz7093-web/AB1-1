# 장상민 포트폴리오

빈집 재생 서비스 **온기로(onkiro.kr)**를 만든 장상민의 반응형 포트폴리오 웹사이트입니다.
외부 라이브러리 없이 **순수 HTML, CSS, JavaScript**만으로 만들었고, GitHub API로 저장소 목록을 불러와 Projects 섹션에 보여줍니다.

- **배포 URL**: https://smz7093-web.github.io/AB1-1/
- **저장소**: https://github.com/smz7093-web/AB1-1

## 스크린샷

| 데스크톱 (라이트) | 데스크톱 (다크) |
| --- | --- |
| ![데스크톱 라이트 모드 Hero 화면](screenshots/desktop-light.jpg) | ![데스크톱 다크 모드 소개 섹션](screenshots/desktop-dark.jpg) |

**Projects: GitHub API 연동 카드와 언어 필터**

![GitHub 저장소 카드 목록과 언어별 필터 버튼](screenshots/desktop-projects.jpg)

**Contact: 연락처(전화·이메일·인스타그램·웹사이트·블로그)와 문의 폼**

![연락처 다섯 칸과 이름·이메일·메시지 문의 폼](screenshots/desktop-contact.jpg)

**모바일 (라이트): Hero / 햄버거 메뉴 열림 / Projects**

![모바일 라이트 모드 화면 세 개](screenshots/mobile-light.png)

**모바일 (다크): Hero / 소개 / 연락하기**

![모바일 다크 모드 화면 세 개](screenshots/mobile-dark.png)

## 사용 기술

| 구분 | 내용 |
| --- | --- |
| 마크업 | HTML5 시맨틱 태그 (`header`, `nav`, `main`, `section`, `article`, `figure`, `footer`) |
| 스타일 | CSS3, CSS 변수, Flexbox, Grid, 미디어 쿼리 (모바일 퍼스트) |
| 동작 | JavaScript ES6+ (화살표 함수, 구조분해 할당, 템플릿 리터럴, `map`/`filter`/`forEach`/`reduce`, `async`/`await`) |
| 브라우저 API | `fetch`, `IntersectionObserver`, `localStorage`, `sessionStorage`, `matchMedia` |
| 외부 리소스 | Google Fonts (Noto Sans KR, Gowun Batang)만 사용 |
| 배포 | GitHub Pages |

## 폴더 구조

```
AB1-1/
├── index.html          # 메인 페이지
├── css/style.css       # 스타일시트
├── js/main.js          # 모든 인터랙션 (defer로 연결)
├── images/             # 로고, 온기로 서비스 캡처
└── screenshots/        # README용 스크린샷
```

## 섹션 구성

| 섹션 | 내용 |
| --- | --- |
| Hero | 인사말, 타이핑 효과, CTA 버튼 (프로젝트 보기 / 연락하기) |
| About | 자기소개, 온기로 로고 이미지, 지역·역할·관심사 |
| Skills | 화면 / 서버·인프라 / AI / 데이터·협업 4개 카드 |
| Projects | 대표 프로젝트 온기로 소개 + GitHub API 저장소 카드 + 언어 필터 |
| Contact | 전화·이메일·인스타그램·웹사이트(onkiro.kr)·블로그, 문의 폼 (유효성 검사) |
| Footer | 저작권, GitHub·Instagram·onkiro.kr·Blog·Email 링크 |

## 기능과 기준값

| 기능 | 동작 | 기준값 |
| --- | --- | --- |
| 햄버거 메뉴 | 768px 미만에서 버튼 클릭 시 `classList.toggle('active')`로 열고 닫음. 메뉴 클릭, 바깥 클릭, Esc로도 닫힘 | 768px |
| 부드러운 스크롤 | 앵커 클릭 → `preventDefault()` → `scrollIntoView({ behavior: 'smooth' })` | - |
| 네비게이션 배경 | 스크롤하면 반투명 배경과 그림자 추가 | **60px** 이상 |
| 맨 위로 버튼 | 스크롤하면 나타나고, 클릭 시 맨 위로 이동 | **300px** 이상 |
| 스크롤 애니메이션 | `IntersectionObserver`로 `.reveal` 요소가 보이면 나타남 (한 번만) | threshold **0.2** |
| 현재 메뉴 강조 | 보고 있는 섹션의 메뉴 색을 바꿈 | 화면 가운데 기준 |
| 다크 모드 | 버튼으로 전환, `localStorage`(`portfolio-theme`)에 저장해 새로고침 후에도 유지 | - |
| 시스템 다크 모드 (보너스) | 저장된 설정이 없으면 `prefers-color-scheme`를 따름 | - |
| 타이핑 효과 (보너스) | Hero에서 세 문장을 한 글자씩 쓰고 지움. 움직임 줄이기 설정 시 정지 | - |
| 프로젝트 필터 (보너스) | 언어별 버튼 클릭 → `array.filter()`로 카드 목록 변경 | - |
| 폼 검사 | 빈 칸 금지, 이메일 형식, 메시지 10자 이상. 에러는 각 입력칸 아래 표시 | - |

> 문의 폼은 실제로 전송하지 않습니다. 제출하면 `event.preventDefault()`로 이동을 막고, 검사를 통과하면 성공 메시지를 보여준 뒤 입력칸을 비웁니다.

## GitHub API 연동

- 엔드포인트: `https://api.github.com/users/smz7093-web/repos?sort=pushed&per_page=100`
- 포크한 저장소는 제외하고, 최근에 작업한(코드를 push한) 순서로 보여줍니다. 카드의 날짜도 마지막 작업일(`pushed_at`)입니다.
- 인증 없는 요청은 시간당 60회로 제한되므로, 결과를 `sessionStorage`에 **10분** 동안 저장해 새로고침마다 다시 요청하지 않습니다. "다시 시도" 버튼은 저장값을 무시하고 새로 요청합니다.

| 상태 | 화면 |
| --- | --- |
| 로딩 | 스피너 + "프로젝트를 불러오는 중..." |
| 성공 | 언어 필터 + 카드 그리드 |
| 에러 | "프로젝트를 불러올 수 없습니다." + 원인 + **다시 시도** 버튼. 403/429(요청 한도 초과)면 언제 다시 시도하면 되는지 안내 |
| 빈 상태 | "표시할 프로젝트가 없습니다." |

**상태 화면 직접 확인하기**: 주소 뒤에 `?demo=`를 붙이면 각 상태를 강제로 볼 수 있습니다.

- 로딩: https://smz7093-web.github.io/AB1-1/?demo=loading#projects
- 에러: https://smz7093-web.github.io/AB1-1/?demo=error#projects
- 빈 상태: https://smz7093-web.github.io/AB1-1/?demo=empty#projects

## 보너스 과제

보너스 4개 중 3개를 구현했습니다.

| 보너스 과제 | 결과 | 확인 방법 |
| --- | --- | --- |
| 프로젝트 필터링 | 완료 | Projects의 언어 버튼 클릭 (예: Python → 6개) |
| 타이핑 효과 | 완료 | 첫 화면 Hero의 두 번째 줄 |
| 시스템 다크 모드 감지 | 완료 | 사이트에서 테마를 고른 적이 없는 상태로 OS 다크 모드를 켜고 끄기 |
| 폼 실제 전송 (Formspree/EmailJS) | 하지 않음 | 외부 서비스 가입이 필요해 제외. 성공 메시지에 "실제로 전송되지 않는다"고 안내 |

### 1. 프로젝트 필터링 (`array.filter()`)

- 저장소를 불러오면 `reduce`로 언어별 개수를 세고, 많이 쓴 언어 순으로 버튼을 만듭니다(`renderFilters`). 버튼에는 개수가 함께 표시됩니다(예: 전체 14, Python 6).
- 버튼을 누르면 `setProjectState({ filter })`로 상태만 바꾸고, `renderProjects()`가 아래처럼 다시 그립니다.

```js
const visibleRepos = repos.filter(
  ({ language }) => filter === '전체' || (language || NO_LANGUAGE) === filter
);
repoGrid.innerHTML = visibleRepos.map(createRepoCard).join('');
```

- 필터 버튼은 JS가 나중에 만드는 요소라, 부모 `.repo-filters`에 이벤트를 한 번만 걸고 `event.target.closest('.filter-button')`으로 누른 버튼을 찾습니다(이벤트 위임).
- 선택된 버튼은 `aria-pressed="true"`와 강조 색으로 표시되고, 필터를 바꿔도 최근 작업 순서는 그대로 유지됩니다.

### 2. 타이핑 효과

- Hero에서 세 문장을 한 글자씩 쓰고 지우기를 반복합니다: "빈집을 숙소로 고칩니다." → "공사비를 숫자로 계산합니다." → "그 과정을 웹으로 만듭니다."
- `setTimeout`으로 한 글자씩 진행합니다. 쓰기 110ms, 지우기 45ms, 다 쓴 뒤 1.8초 멈춤입니다.
- 상태는 `phraseIndex`(몇 번째 문장), `charIndex`(몇 글자), `isDeleting`(쓰는 중/지우는 중) 세 개이고, 매 순간 `phrase.slice(0, charIndex)`를 `textContent`로 넣습니다.
- 접근성:
  - 기기에서 "동작 줄이기"(`prefers-reduced-motion`)를 켜면 움직이지 않고 첫 문장만 보여줍니다.
  - 글자가 바뀔 때마다 화면 읽기 프로그램이 읽지 않도록 움직이는 줄은 `aria-hidden` 처리하고, 전체 문장을 숨김 텍스트(`sr-only`)로 한 번만 제공합니다.

### 3. 시스템 다크 모드 감지 (`prefers-color-scheme`)

- 테마를 정하는 우선순위: **사용자가 직접 고른 값(localStorage) → 시스템 설정**.

```js
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
const themeState = {
  theme: localStorage.getItem(CONFIG.themeStorageKey) || (systemDark.matches ? 'dark' : 'light'),
};
```

- 사이트를 켜 둔 채 OS 설정을 바꿔도 `change` 이벤트로 바로 따라갑니다. 단, 사용자가 버튼으로 직접 고른 적이 있으면 그 선택을 존중해 바꾸지 않습니다.

```js
systemDark.addEventListener('change', (event) => {
  if (!localStorage.getItem(CONFIG.themeStorageKey)) {
    setTheme(event.matches ? 'dark' : 'light', { save: false });
  }
});
```

### 4. 폼 실제 전송 (구현하지 않음)

- Formspree나 EmailJS는 외부 서비스 가입과 키 발급이 필요해 이번 과제에서는 제외했습니다.
- 대신 유효성 검사와 성공 메시지까지는 모두 동작하며, 성공 메시지에 "이 폼은 실제로 전송되지 않으니 이메일이나 전화로 연락해 달라"고 안내합니다.
- 연결한다면 `submit` 처리에서 검사를 통과한 뒤 `fetch('https://formspree.io/f/<폼 ID>', { method: 'POST', body: new FormData(form) })`로 보내고, 보내는 중·성공·실패를 기존 `formState`에 상태로 추가하면 됩니다.

## 설계 설명

### 1. 시맨틱 태그를 쓴 이유와 구조 기준

`div`만 쓰면 화면은 같아도 브라우저, 검색 엔진, 스크린 리더는 어디가 메뉴이고 어디가 본문인지 알 수 없습니다.
그래서 "이 영역이 페이지에서 어떤 역할을 하는가"를 기준으로 태그를 골랐습니다.

- 사이트 전체에 반복되는 머리 부분은 `header`, 그 안의 이동 메뉴는 `nav`
- 페이지의 고유한 내용은 `main` 하나에 담고, 메뉴로 이동할 수 있는 단위마다 `section`과 제목(`h2`)을 둠
- 혼자 떼어 내도 의미가 통하는 덩어리(기술 카드, 프로젝트 카드)는 `article`
- 이미지와 설명은 `figure` + `figcaption`, 소개의 지역·역할 같은 항목은 `dl`
- 폼은 `label for`와 `input id`를 짝지어, 라벨을 눌러도 입력칸에 포커스가 가고 스크린 리더가 이름을 읽게 함

### 2. Flexbox와 Grid를 고른 기준

- **Flexbox는 한 방향(가로 또는 세로)으로 늘어놓을 때** 씁니다. 네비게이션은 "로고 ↔ 메뉴 ↔ 버튼"을 한 줄에 놓고 양 끝으로 벌리면 되므로 `display: flex; justify-content: space-between`을 썼습니다. 버튼 묶음, 태그 목록, 푸터도 같은 이유로 Flexbox입니다.
- **Grid는 가로와 세로를 함께 맞춰야 할 때** 씁니다. 프로젝트 카드는 여러 줄로 쌓이면서 열 너비가 맞아야 하므로 `grid-template-columns: repeat(auto-fit, minmax(260px, 1fr))`을 썼습니다. 화면이 넓으면 3열, 좁으면 1열로 미디어 쿼리 없이 바뀝니다. About(사진 + 글), Skills, Contact처럼 칸을 나누는 큰 배치도 Grid입니다.

### 3. DOM 선택과 이벤트 연결 흐름

1. `querySelector` / `querySelectorAll`로 요소를 찾고 (`$`, `$$` 도우미 함수)
2. `addEventListener('click' | 'submit' | 'scroll' | 'input' | 'blur', ...)`로 이벤트를 연결하고
3. 핸들러 안에서 상태를 바꾼 뒤 `textContent`, `innerHTML`, `classList.add/remove/toggle`로 화면을 바꿉니다.

HTML에는 `onclick`을 하나도 쓰지 않았습니다. 필터 버튼이나 다시 시도 버튼처럼 나중에 JS가 만드는 요소는 **이벤트 위임**으로 부모 요소 하나에서 처리합니다.

### 4. ES6+ 문법을 쓴 곳

- **화살표 함수**: 짧은 콜백과 렌더 함수 (`const renderMenu = () => { ... }`)를 간결하게 씀
- **구조분해 할당**: API 응답에서 필요한 값만 꺼내고 이름을 바꿈 (`stargazers_count: stars`), 상태 객체에서 값 꺼내기 (`const { status, repos, filter } = projectState`)
- **템플릿 리터럴**: 저장소 카드, 상태 화면 HTML을 데이터와 함께 만듦
- **배열 메서드**: `map`(데이터 → 카드 HTML), `filter`(포크 제외, 언어 필터), `forEach`(요소 순회), `reduce`(언어별 개수 세기)

### 5. 비동기 처리와 상태 표시

`fetchRepos`는 `async` 함수입니다. 요청 전에 상태를 `loading`으로 바꿔 스피너를 그리고, `await fetch()` 결과에 따라 `success`/`empty`/`error`로 바꿉니다.
`response.ok`가 아니면 직접 `throw`하고, `try/catch`에서 모든 실패를 한 곳에서 `error` 상태로 모읍니다. 네트워크가 끊긴 경우(`TypeError`)와 요청 한도 초과(403/429)는 메시지를 따로 보여줍니다.

### 6. 이벤트 → 상태 → 렌더링 (React의 기초)

모든 기능을 같은 모양으로 만들었습니다. **상태 객체 하나 + 상태를 바꾸는 함수 + 상태를 보고 화면을 그리는 render 함수**입니다.
화면을 직접 고치지 않고 항상 상태를 바꾼 뒤 render를 부르기 때문에, 화면은 언제나 상태와 일치합니다. React의 `useState`와 렌더링이 바로 이 흐름을 자동으로 해 주는 것입니다.

| 흐름 | 이벤트 | 상태 | 렌더링 |
| --- | --- | --- | --- |
| 다크 모드 | 테마 버튼 `click` | `themeState.theme` | `renderTheme()` → `data-theme` 속성, 버튼 라벨 |
| 햄버거 메뉴 | 햄버거 `click`, Esc, 바깥 클릭 | `menuState.isOpen` | `renderMenu()` → `.active`, `aria-expanded` |
| 스크롤 | `scroll` | `scrollState.isScrolled`, `showTopButton` | `renderScroll()` → 헤더 배경, 맨 위로 버튼 |
| 프로젝트 | 페이지 로드, 다시 시도 `click` | `projectState.status` | `renderProjects()` → 로딩/성공/에러/빈 화면 |
| 필터 | 필터 버튼 `click` | `projectState.filter` | `renderProjects()` → 카드 목록 |
| 문의 폼 | `input`, `blur`, `submit` | `formState.values/errors/touched` | `renderForm()` → 에러 문구, 성공 메시지 |

## 로컬에서 실행하기

VS Code에서 폴더를 열고 **Live Server** 확장으로 `index.html`을 엽니다(Open with Live Server).
또는 터미널에서 다음을 실행한 뒤 http://127.0.0.1:5500 으로 접속합니다.

```bash
python -m http.server 5500
```

## 코드 규칙

- `var` 대신 `const`, `let`만 사용
- HTML의 `onclick` 같은 인라인 이벤트와 인라인 `style` 속성 사용 안 함
- JavaScript는 `<script src="js/main.js" defer>`로 연결
- 최신 Chrome 기준으로 확인
