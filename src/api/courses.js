import apiClient from "./axios";

// 서버 값 → 화면 값
const NUMBER_MAP = { FIRST: 1, SECOND: 2, THIRD: 3, FOURTH: 4 };
const TYPE_MAP = {
  MAJOR_FOUNDATION: "전공기초",
  MAJOR_CORE: "전공핵심",
  MAJOR_ADVANCED: "전공심화",
};

const toCourse = (d) => ({
  id: d.courseId,
  professorId: d.professorId,
  name: d.courseName ?? "",
  professor: d.professorName ?? "",
  grade: NUMBER_MAP[d.grade] ?? null,
  credits: NUMBER_MAP[d.credits] ?? null,
  type: TYPE_MAP[d.courseType] ?? d.courseType ?? "",
});

// 한 번에 50개까지만 와서 다음 페이지가 없을 때까지 반복
// sort: "name"(과목명순) | "rating"(평점순)
export async function fetchCourses(signal, sort = "name") {
  const courses = [];
  let page = 0;
  let hasNext = true;

  while (hasNext) {
    const res = await apiClient.get("/api/courses", {
      params: { page, size: 50, sort },
      signal,
    });
    const data = res.data.data;
    courses.push(...data.courses.map(toCourse));
    hasNext = data.hasNext;
    page += 1;
  }
  return courses;
}

// 인기 강의 (최대 4개)
export async function fetchPopularCourses(signal) {
  const res = await apiClient.get("/api/courses/popular", { signal });
  return res.data.data.map(toCourse);
}

// 강의 상세 (없는 강의면 null)
// 상세 응답에는 여러 교수의 수업이 들어 있어서 고른 교수의 수업을 찾음
export async function fetchCourse(courseId, professorId, signal) {
  let data;
  try {
    const res = await apiClient.get(`/api/courses/${encodeURIComponent(courseId)}`, { signal });
    data = res.data.data;
  } catch (error) {
    // 404: 없는 강의, 400: 잘못된 주소 (예: /course/abc)
    if ([400, 404].includes(error.response?.status)) return null;
    throw error;
  }

  // 주소에 professorId가 없으면 첫 번째 수업을 보여 줌
  const offering = professorId
    ? data.offerings.find((item) => String(item.professor?.professorId) === professorId)
    : data.offerings[0];
  if (!offering) return null;

  return {
    ...toCourse({ ...data, ...offering, ...offering.professor }),
    description: data.courseDetail ?? "",
  };
}