# jeongboBada Frontend

> 이 파일은 팀이 쓰는 AI 에이전트(Codex, Claude Code 등)가 **함께 읽는 프로젝트 규칙**이다.
> Codex는 이 파일을 직접 읽고, Claude Code는 `CLAUDE.md`의 `@AGENTS.md`로 불러온다.
> **규칙은 이 파일에서만 고친다.** `CLAUDE.md`에 같은 내용을 복사하지 않는다.

인천대학교 정보통신학과 정보 플랫폼(정보바다)의 프론트엔드. 소모임 팀 프로젝트.

## 기술 스택
- React 19, Vite, JavaScript (TypeScript 아님)
- 라우팅: react-router-dom 6 (`src/routes/router.jsx`)
- API 요청: axios (`src/api/axios.js`의 `apiClient`)
- 스타일: CSS Modules (`*.module.css`), 아이콘: lucide-react
- 배포: Vercel. 백엔드는 별도 레포(`jeongboBada-backend`)이며 REST API로 통신한다

## 실행과 검사
```bash
npm ci
cp .env.example .env   # VITE_API_BASE_URL: 백엔드 주소
npm run dev
```

작업을 마치기 전에 아래 두 가지를 통과시킨다. CI도 같은 검사를 한다.
```bash
npm run lint
npm run build
```

## 폴더 구조
- `src/api/` : 백엔드 요청 함수
- `src/pages/` : 화면 (기능별 폴더)
- `src/components/` : 화면에서 쓰는 컴포넌트 (기능별 폴더, 공용은 `common/`)
- `src/hooks/` : 공용 훅
- `src/routes/` : 라우터
- `src/utils/` : 공용 함수

## 작업 기준
- 화면은 피그마 와이어프레임, 요청·응답은 백엔드 `docs/api-spec.md`와 Swagger를 기준으로 한다.
- 피그마와 API가 서로 다르면 짐작해서 맞추지 말고 팀에 확인한다.
- 지금 필요한 것만 만든다. 정해지지 않은 기획을 예상해서 코드를 넣지 않는다.

## 코드 규칙
- API 요청은 `src/api/`에 함수로 만들고 `apiClient`를 쓴다. 화면에서 axios를 직접 호출하지 않는다.
- **로그인 없이 호출하는 API를 추가하면 `src/api/axios.js`의 `PUBLIC_ENDPOINTS`도 확인한다.**
  가입·로그인처럼 토큰을 보내지 않아야 하는 요청만 넣는다.
- 불러오는 중, 실패, 결과 없음 상태를 모두 화면에 표시한다.
- 새 화면을 만들면 `src/routes/router.jsx`에 등록한다. 아직 없는 화면으로 이동하는 버튼은 만들지 않거나 "준비 중"으로 막는다.
- 린트 오류를 `eslint-disable`로 숨기지 않는다. 꼭 필요하면 이유를 주석으로 적는다.

## 보안
- **비밀번호·토큰·인증번호를 콘솔에 출력하지 않는다.** axios의 `error` 객체에는 요청 내용과 토큰이 들어 있으므로 통째로 출력하지 않고 `src/utils/logError.js`를 쓴다 (#86).
  ```js
  logError("로그인 실패:", error);
  ```
- 비밀번호를 `localStorage`, `sessionStorage`, 주소, 라우터 `state`에 저장하지 않는다.
- `VITE_`로 시작하는 환경변수는 브라우저에 공개된다. 비밀 키를 넣지 않는다.
- `.env`는 커밋하지 않는다. 새 환경변수는 `.env.example`에도 추가한다.

## 임시 데이터(mock)
- `mock/` 폴더에 두고, 임시 데이터를 쓰는 곳에 `API 연동 전` 주석을 남긴다.
- main에 반영하기 전에 임시 데이터를 쓰는 화면을 확인한다. 실제 정보로 오해할 수 있으면 "준비 중"으로 막는다.

## 브랜치·커밋·PR
- `develop`에서 브랜치를 만들고 PR도 `develop`으로 올린다. 배포할 때 `develop`을 `main`에 반영한다.
- 브랜치 이름: `feat/course-list`, `fix/signup-ui`처럼 `<타입>/<내용>`
- 커밋·PR·이슈 제목: `<타입>: <한 줄 요약>` 예) `feat: 강의 목록 페이지 UI 구현`

| 타입 | 언제 |
|---|---|
| feat | 새 기능 |
| fix | 버그 수정 |
| refactor | 동작은 그대로인 구조 개선 |
| docs | 문서 |
| test | 테스트 |
| chore | 빌드·설정·의존성 |
| perf | 성능 개선 |

- **AI 서명 금지.** 커밋 메시지·PR 제목·본문에 AI 도구 서명(`Co-Authored-By: Claude ...`, `Generated with ...` 등)을 넣지 않는다.
  Claude Code는 `.claude/settings.json` 설정으로 자동으로 붙이지 않는다. 다른 도구는 직접 지킨다.
