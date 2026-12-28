import apiClient from "./axios";

// 공용 apiClient(src/api/axios.js)를 사용해 토큰 첨부·만료 시 재발급을 함께 처리한다.
// 배포 서버(Render)는 잠들어 있으면 첫 요청에 수십 초가 걸리므로 timeout을 넉넉히 둔다.
const ADMIN_TIMEOUT = 60000;

// 서버 공통 응답 { success, data, code, message, errors? } 의 에러를 화면에서 쓰기 쉬운 형태로 바꾼다.
export class AdminApiError extends Error {
  constructor({ status, code, message, errors }) {
    super(message);
    this.name = "AdminApiError";
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

const toAdminError = (error) => {
  if (error instanceof AdminApiError) return error;

  const response = error?.response;
  if (!response) {
    return new AdminApiError({
      status: 0,
      code: "NETWORK_ERROR",
      message:
        error?.code === "ECONNABORTED"
          ? "서버 응답이 너무 늦어요. 잠시 후 다시 시도해 주세요."
          : "서버에 연결하지 못했어요. 네트워크 상태를 확인해 주세요.",
    });
  }

  const body = response.data ?? {};
  return new AdminApiError({
    status: response.status,
    code: body.code,
    message: body.message || "요청을 처리하지 못했어요.",
    errors: body.errors,
  });
};

const request = async (config) => {
  try {
    const response = await apiClient.request({
      timeout: ADMIN_TIMEOUT,
      ...config,
    });
    const body = response.data ?? {};
    if (body.success === false) {
      throw new AdminApiError({
        status: response.status,
        code: body.code,
        message: body.message || "요청을 처리하지 못했어요.",
        errors: body.errors,
      });
    }
    return body.data;
  } catch (error) {
    throw toAdminError(error);
  }
};

export const hasAccessToken = () =>
  Boolean(localStorage.getItem("accessToken"));

// 내 정보 { nickname, studentId, email, department, role }
export const getMe = () => request({ method: "get", url: "/api/users/me" });

// 헤더처럼 페이지마다 다시 그려지는 곳에서 쓰는 캐시 버전. 토큰이 바뀌면 다시 조회한다.
let meCache = { token: null, promise: null };

// 로그아웃 시 캐시를 초기화할 함수
export const clearMeCache = () => {
  meCache = { token: null, promise: null };
};

export const getMeCached = () => {
  const token = localStorage.getItem("accessToken");
  if (!token) return Promise.reject(new AdminApiError({ status: 401 }));
  if (meCache.token !== token || !meCache.promise) {
    const promise = getMe().catch((error) => {
      if (meCache.promise === promise) meCache = { token: null, promise: null };
      throw error;
    });
    meCache = { token, promise };
  }
  return meCache.promise;
};

// status: "PENDING" | "APPROVED" | "REJECTED"
export const getVerifications = (status) =>
  request({
    method: "get",
    url: "/api/admin/verifications",
    params: { status },
  });

// { applicant, documentUrl } — documentUrl은 5분 뒤 만료, 처리된 신청은 null
export const getVerification = (userId) =>
  request({ method: "get", url: `/api/admin/verifications/${userId}` });

export const approveVerification = (userId) =>
  request({
    method: "post",
    url: `/api/admin/verifications/${userId}/approve`,
  });

export const rejectVerification = (userId, reason) =>
  request({
    method: "post",
    url: `/api/admin/verifications/${userId}/reject`,
    data: { reason },
  });

// 관리자 목록 공통 조회. page는 0부터, 빈 검색 조건은 보내지 않는다.
// 응답 { items, page, size, totalElements, totalPages, hasNext }
const getPage = (url, { page, size, ...filters }) =>
  request({
    method: "get",
    url,
    params: {
      page,
      size,
      ...Object.fromEntries(
        Object.entries(filters).filter(([, value]) => value),
      ),
    },
  });

// 후기 목록 (최신순). 후기는 익명이라 작성자 정보는 오지 않는다.
// filters: { keyword, courseId, academicYear, semester, rating }
export const getAdminReviews = (params) =>
  getPage("/api/admin/reviews", params);

export const deleteAdminReview = (reviewId) =>
  request({ method: "delete", url: `/api/admin/reviews/${reviewId}` });

// 학습자료 목록 (최신순). filters: { keyword, courseId, materialType }
export const getAdminMaterials = (params) =>
  getPage("/api/admin/materials", params);

// 첨부 파일도 함께 지워진다.
export const deleteAdminMaterial = (materialId) =>
  request({ method: "delete", url: `/api/admin/materials/${materialId}` });

// 회원 목록 (최근 가입순). 학번과 이메일은 가려진 값으로 온다.
// filters: { keyword, status } — 닉네임은 부분 일치, 학번·이메일은 전체 일치
export const getAdminUsers = (params) => getPage("/api/admin/users", params);

// 로그인 잠금을 풀고 실패 횟수를 0으로 되돌린다.
export const unlockAdminUser = (userId) =>
  request({ method: "post", url: `/api/admin/users/${userId}/unlock` });

// 강의 목록 (강의명순, 숨긴 강의 포함). filters: { keyword }
// 강의마다 offerings에 모든 학기·분반이 최근 학기부터 들어 있다.
export const getAdminCoursePage = (params) =>
  getPage("/api/admin/courses", params);

// 숨긴 강의를 포함한 전체 강의. 한 번에 50개까지만 와서 다음 페이지가 없을 때까지 반복한다.
export const getAdminCourses = async () => {
  const courses = [];
  let page = 0;
  let hasNext = true;

  while (hasNext) {
    const data = await getAdminCoursePage({ page, size: 50 });
    courses.push(...(data?.items ?? []));
    hasNext = data?.hasNext ?? false;
    page += 1;
  }
  return courses;
};

// data: { courseCode, courseName, courseDetail, offering }
export const createAdminCourse = (data) =>
  request({ method: "post", url: "/api/admin/courses", data });

// 보낸 값만 바뀐다. { courseName, courseDetail, hidden }
export const updateAdminCourse = (courseId, data) =>
  request({ method: "patch", url: `/api/admin/courses/${courseId}`, data });

export const createAdminOffering = (courseId, data) =>
  request({
    method: "post",
    url: `/api/admin/courses/${courseId}/offerings`,
    data,
  });

export const updateAdminOffering = (offeringId, data) =>
  request({
    method: "patch",
    url: `/api/admin/course-offerings/${offeringId}`,
    data,
  });
