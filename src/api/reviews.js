import apiClient from "./axios";

// 서버 값 → 화면 값
const RATING_MAP = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 };
const SEMESTER_MAP = {
  FIRST: "1학기",
  SUMMER: "여름학기",
  SECOND: "2학기",
  WINTER: "겨울학기",
};
const ATTENDANCE_MAP = {
  NONE: "안함",
  ELECTRONIC: "전자출결",
  ROLL_CALL: "호명출석",
  OTHER: "기타",
};
const GRADING_MAP = {
  VERY_GENEROUS: "매우 너그러움",
  GENEROUS: "너그러움",
  NORMAL: "보통",
  STRICT: "깐깐함",
  VERY_STRICT: "매우 깐깐함",
};
const GROUP_MAP = { NONE: "없음", SOMETIMES: "가끔", ALWAYS: "매번" };
const EXAM_MAP = { ZERO: "없음", ONE: "1회", TWO: "2회", THREE_OR_MORE: "3회 이상" };
const FREQUENCY_MAP = { NONE: "없음", LOW: "적음", NORMAL: "보통", HIGH: "많음" };

// 교수별 후기 목록
export async function fetchReviews(courseId, professorId, signal) {
  const res = await apiClient.get(`/api/courses/${courseId}/reviews`, {
    params: { professorId },
    signal,
  });
  return res.data.data.map((d) => ({
    id: d.reviewId,
    rating: RATING_MAP[d.rating] ?? 0,
    // YEAR_2025 + FIRST → "2025년 1학기"
    semester: `${d.academicYear.replace("YEAR_", "")}년 ${SEMESTER_MAP[d.semester] ?? ""}`,
    content: d.content ?? "",
    createdAt: d.createdAt ?? "",
  }));
}

// 교수별 후기 요약 (후기가 3개보다 적으면 null)
export async function fetchReviewSummary(courseId, professorId, signal) {
  const res = await apiClient.get(`/api/courses/${courseId}/reviews/summary`, {
    params: { professorId },
    signal,
  });
  const d = res.data.data;
  if (!d.summaryAvailable) return null;

  return {
    rating: d.averageRating,
    attendance: ATTENDANCE_MAP[d.attendance],
    grading: GRADING_MAP[d.gradingType],
    teamProject: GROUP_MAP[d.groupActivity],
    exams: EXAM_MAP[d.examCount],
    assignments: FREQUENCY_MAP[d.assignmentFrequency],
    quiz: FREQUENCY_MAP[d.quizFrequency],
  };
}