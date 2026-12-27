# 정보바다 프론트엔드

- 기준: 2026-12-27, `develop` 브랜치 (`9359859`)
- 백엔드 API 내용은 같은 날 배포 서버의 API 명세에서 확인한 것

## 1. 먼저 알아둘 것

- **전공 강의평(`/course`)은 화면만 있고 전부 임시 데이터**. 백엔드에 강의·후기·자료 API가 이미 있으므로 연동이 가장 큰 남은 작업 (5번 참고)
- **없는 주소로 이동하는 버튼이 5곳** 있음. 헤더의 "비밀번호 변경"은 주소만 고치면 되는 버그 (4번 참고)
- **서류 재제출의 `resubmitCredential.js`는 지우면 안 됨**. 서버가 비밀번호를 요구함 (3번 참고)

## 2. 실행 및 협업

### 실행

- 기술: React 19, Vite 8, React Router 6, axios, CSS Modules (JavaScript, TypeScript 아님)
- 작성 시점 확인 환경: Node 22.17

```bash
npm install
cp .env.example .env   # VITE_API_BASE_URL 설정
npm run dev            # 개발 서버
npm run build          # 빌드
npm run lint           # ESLint
```

- `VITE_API_BASE_URL`: 백엔드 주소
  - 로컬: `http://localhost:8080`
  - 배포: `https://jeongbobada-backend.onrender.com`
- `.env`는 git에 올라가지 않음
- 배포 서버(Render)는 쉬고 있으면 첫 요청에 수십 초가 걸릴 수 있음
- API 명세(JSON): `{백엔드 주소}/v3/api-docs`
- 자동 테스트는 없음. 빌드, ESLint, 직접 실행으로 확인

### 브랜치와 PR

- 기본 브랜치는 `develop`. `feat/...`, `fix/...` 브랜치에서 작업 후 `develop`으로 PR
- PR 템플릿에는 "main 대상"이라고 적혀 있으나 실제로는 `develop`으로 머지해 옴
- PR 템플릿의 `./gradlew test`는 백엔드용 명령. 프론트는 `npm run build`, `npm run lint`로 대체
- 커밋 메시지: `<타입>: <한 줄 요약>` (feat, fix, refactor, docs, test, chore, perf)
- `main`의 마지막 커밋은 2026-11-20로, 이후 `develop` 작업은 `main`에 반영되지 않음

## 3. 구조와 주요 동작

### 폴더

| 위치                    | 내용                                                            |
| ----------------------- | --------------------------------------------------------------- |
| `src/routes/router.jsx` | 전체 주소 목록                                                  |
| `src/pages/`            | 화면 (`auth`, `dashboard`, `professor`, `course`, `admin`)      |
| `src/components/`       | 화면별 구성 요소와 공용 `Header`, `Footer`                      |
| `src/api/`              | 백엔드 호출                                                     |
| `src/hooks/`            | `useFetch`(조회·캐시), `useIsStuck`(상단 고정 감지), `useWheel` |
| `src/utils/`            | 재제출용 비밀번호 전달, 오픈채팅 링크                           |

### 화면별 상태

| 화면                           | 주소                                     | 상태                         |
| ------------------------------ | ---------------------------------------- | ---------------------------- |
| 홈 / 소개                      | `/`, `/about`                            | 정적 화면                    |
| 로그인 / 회원가입              | `/login`, `/signup`                      | API 연동                     |
| 비밀번호 재설정                | `/password-reset`                        | API 연동                     |
| 서류 재제출                    | `/verification/resubmit`                 | API 연동                     |
| 교수 목록 / 상세               | `/professor/list`, `/professor/:id`      | API 연동                     |
| 관리자 가입 승인               | `/admin/verifications`                   | API 연동                     |
| 관리자 회원 관리               | 없음 (`AdminMembers.jsx`만 존재)         | 임시 데이터, 주소 연결 안 함 |
| 전공 강의평 메인 / 목록 / 상세 | `/course`, `/course/list`, `/course/:id` | **임시 데이터**              |

### 로그인과 토큰

- 토큰은 `localStorage`의 `accessToken`, `refreshToken`에 저장
- `src/api/axios.js`가 토큰 첨부와 재발급을 처리
  - `401` + `AUTHENTICATION_REQUIRED`일 때만 재발급 후 원래 요청을 재시도
  - 재발급에 실패하면 토큰을 지우고 `/login`으로 이동
- **로그인 없이 부르는 API를 추가하면 `PUBLIC_ENDPOINTS`에 주소를 등록해야 함**
- 관리자 화면은 `AdminRoute`가 `GET /api/users/me`의 `role`을 확인. 실제 권한 차단은 백엔드 담당

### 가입 승인과 서류 재제출

1. 로그인 응답이 `403`이면 코드에 따라 모달 표시 (`Login.jsx`)
   - `VERIFICATION_PENDING`: 승인 대기
   - `VERIFICATION_REJECTED`: 반려
2. 반려 모달의 "서류 다시 올리기"로 재제출 페이지 이동
3. `POST /api/auth/verification/resubmit`으로 `studentId`, `password`, `file` 전송
4. 성공하면 승인 대기 모달 표시

- 서버가 `password`를 요구하지만 화면에서는 다시 묻지 않음
- 로그인 때 입력한 값을 `src/utils/resubmitCredential.js`가 메모리로만 전달하고, 페이지를 벗어나면 삭제
- 새로고침하면 값이 사라져 로그인 페이지로 이동하는 것이 정상 동작

### 기타

- 카카오톡 오픈채팅 주소는 `src/utils/support.js` 한 곳에서 관리
- 교수 정보는 한 번 조회하면 새로고침 전까지 캐시를 사용 (`src/api/professors.js`)

## 4. 알려진 문제

### 없는 주소로 이동하는 버튼

| 위치                         | 이동 주소         | 필요한 조치                                                      |
| ---------------------------- | ----------------- | ---------------------------------------------------------------- |
| 헤더 프로필 > 비밀번호 변경  | `/reset-password` | `/password-reset`으로 수정하거나, 로그인 사용자용 변경 화면 제작 |
| 헤더 프로필 > 내 정보        | `/my`             | 마이페이지 제작                                                  |
| 헤더 사람 아이콘 (로그인 전) | `/my`             | 마이페이지 제작 또는 `/login`으로 변경                           |
| 홈 화면                      | `/lab/list`       | 연구실 페이지 제작 또는 버튼 비활성화                            |
| 홈 화면                      | `/grade`          | 해당 페이지 제작 또는 버튼 비활성화                              |

### 동작하지 않거나 임시인 부분

- 헤더의 검색 버튼, 푸터의 화살표 버튼: 눌러도 동작 없음
- 홈 공지: 코드에 직접 작성되어 있고, 문의 이메일이 "정보바다 전용 이메일"이라는 임시 문구
- 강의 상세에서 로그인하러 가면 원래 페이지로 돌아오지 않음. `state.from`을 넘기지만 `Login.jsx`가 사용하지 않고 항상 홈으로 이동
- 강의 상세의 후기 작성 버튼: `goToWrite`가 빈 함수
- 강의 상세의 공감, 수정: 화면 상태만 바뀌고 저장되지 않음

### ESLint 오류 3건

- `src/main.jsx:3`: 사용하지 않는 `BrowserRouter` import (삭제하면 됨)
- `src/pages/auth/ResetPw.jsx:36`: 렌더링 중 `Date.now()` 호출. `useState(() => Date.now())`로 변경
- `src/pages/auth/Signup.jsx:357`: effect 안에서 바로 `setState` 호출

## 5. 남은 작업 (권장 순서)

1. **헤더 "비밀번호 변경" 주소 수정, ESLint 오류 정리**
2. **강의 목록·상세 API 연동**
3. **후기 조회·작성·수정·삭제 연동**
4. **학습자료 탭 연동**: 현재는 "등록된 학습자료가 없습니다" 문구만 표시
5. **마이페이지 제작**: 닉네임, 이메일, 비밀번호 변경 API가 이미 있음
6. **관리자 나머지 메뉴**: 가입 승인 외에는 비활성 상태. 회원 관리 API는 명세에 없어 백엔드 작업이 먼저 필요

### 연동에 쓸 백엔드 API (아직 프론트에서 호출하지 않음)

| 기능                        | API                                                                                     |
| --------------------------- | --------------------------------------------------------------------------------------- |
| 강의 목록 / 상세            | `GET /api/courses`, `GET /api/courses/{courseId}`                                       |
| 후기 조회 / 작성            | `GET`, `POST /api/courses/{courseId}/reviews`                                           |
| 후기 수정 / 삭제            | `PUT`, `DELETE /api/courses/{courseId}/reviews/{reviewId}`                              |
| 자료 목록 / 등록            | `GET`, `POST /api/courses/{courseId}/materials`                                         |
| 자료 상세 / 삭제 / 다운로드 | `GET`, `DELETE /api/materials/{materialId}`, `GET /api/materials/{materialId}/download` |
| 내 정보 변경                | `PATCH /api/users/me/nickname`, `/email`, `/password`                                   |
| 이메일 변경 인증번호        | `POST /api/users/me/email/send-code`                                                    |

### 강의평 연동 전 백엔드와 맞출 것

현재 화면과 API 명세가 달라 그대로 연결하면 빠지는 기능이 있음

| 항목        | 현재 화면                                      | 백엔드 명세                                   |
| ----------- | ---------------------------------------------- | --------------------------------------------- |
| 목록 검색   | 초성 검색, 학년·학점·종류·교수 필터, 정렬      | `keyword`, `page`, `size`만 지원              |
| 목록 별점   | 카드 표시, 평점순 정렬                         | 목록 응답에 별점 없음                         |
| 전공 종류   | 전공필수, 전공선택                             | 전공기초, 전공핵심, 전공심화에 해당하는 값    |
| 강의와 교수 | 강의 하나에 교수 한 명                         | 상세 응답의 `offerings`에 개설 강의별 교수    |
| 후기 항목   | 공감 수, 내 후기 여부, 수강 학기, 출결 등 설문 | 조회 응답은 별점, 내용, 작성·수정일만 제공    |
| 값 형식     | 숫자                                           | 별점 `ONE`~`FIVE`, 학년·학점 `FIRST`~`FOURTH` |

- 임시 데이터 위치: `src/pages/course/mock/`, `Course.jsx`의 `popularCourses`
- 연동 방식은 `src/api/professors.js` + `useFetch` 조합을 참고

## 6. 확인되지 않은 것

- 서류 재제출 → 승인 대기 모달, 오픈채팅 버튼은 빌드로만 확인함. 반려된 테스트 계정으로 직접 확인 필요
- 프론트엔드 배포 위치와 방법은 저장소에 기록이 없음
- `develop`에 머지되지 않은 원격 브랜치의 필요 여부: `feat/course-lecture`, `feat/sticky-header`, `정보바다UI`
