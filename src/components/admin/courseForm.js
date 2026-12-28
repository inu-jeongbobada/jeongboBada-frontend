// 강의 관리의 표시 이름과 학기·분반 입력값 변환

export const SEMESTER_LABEL = {
  FIRST: "1학기",
  SUMMER: "여름학기",
  SECOND: "2학기",
  WINTER: "겨울학기",
};
export const GRADE_LABEL = {
  FIRST: "1학년",
  SECOND: "2학년",
  THIRD: "3학년",
  FOURTH: "4학년",
};
export const CREDIT_LABEL = {
  FIRST: "1학점",
  SECOND: "2학점",
  THIRD: "3학점",
  FOURTH: "4학점",
};
export const TYPE_LABEL = {
  MAJOR_FOUNDATION: "전공기초",
  MAJOR_CORE: "전공핵심",
  MAJOR_ADVANCED: "전공심화",
};
export const EVALUATION_LABEL = { RELATIVE: "상대평가", ABSOLUTE: "절대평가" };
export const ONLINE_LABEL = {
  OFFLINE: "대면",
  ONLINE: "온라인",
  BLENDED_LEARNING: "블렌디드",
};

// 값이 없는 항목은 ""로 둔다 (select·input에 그대로 넣기 위해서)
export const toOfferingDraft = (offering) => ({
  professorId: String(offering?.professor?.professorId ?? ""),
  academicYear: String(offering?.academicYear ?? new Date().getFullYear()),
  semester: offering?.semester ?? "",
  section: offering?.section ?? "",
  grade: offering?.grade ?? "",
  credits: offering?.credits ?? "",
  courseTime: offering?.courseTime ?? "",
  courseType: offering?.courseType ?? "",
  evaluationType: offering?.evaluationType ?? "",
  isOnline: offering?.isOnline ?? "",
});

export const toOfferingPayload = (draft) => ({
  ...draft,
  professorId: Number(draft.professorId),
  academicYear: Number(draft.academicYear),
  courseTime: draft.courseTime.trim(),
  evaluationType: draft.evaluationType || null,
  isOnline: draft.isOnline || null,
});

// 입력값 오류면 서버가 알려준 항목별 이유를 보여준다.
export const toFormError = (error) =>
  error.errors?.map((item) => item.message).join(" ") || error.message;
