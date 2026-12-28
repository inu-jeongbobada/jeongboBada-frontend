import { useState } from "react";

import styles from "../../components/admin/AdminList.module.css";
import { deleteAdminReview, getAdminReviews } from "../../api/admin";
import {
  ConfirmDialog,
  FilterSelect,
  ListBody,
  ListToolbar,
  Notice,
  Pagination,
} from "../../components/admin/AdminListParts";
import useAdminList from "../../components/admin/useAdminList";
import useCourseOptions from "../../components/admin/useCourseOptions";
import {
  formatDate,
  readId,
  readKeyword,
  readOption,
} from "../../components/admin/adminUtils";

const KEYWORD_MAX = 50;

// 서버 값 → 화면 값 (필터 선택지 순서로도 쓴다)
const YEAR_LABEL = {
  YEAR_2027: "2027",
  YEAR_2026: "2026",
  YEAR_2025: "2025",
  YEAR_2024: "2024",
  YEAR_2023: "2023",
};
const SEMESTER_LABEL = {
  FIRST: "1학기",
  SUMMER: "여름학기",
  SECOND: "2학기",
  WINTER: "겨울학기",
};
const RATING_LABEL = { FIVE: "5", FOUR: "4", THREE: "3", TWO: "2", ONE: "1" };

const formatSemester = (review) =>
  `${YEAR_LABEL[review.academicYear] ?? review.academicYear}-${SEMESTER_LABEL[review.semester] ?? review.semester}`;

const readFilters = (params) => ({
  keyword: readKeyword(params, KEYWORD_MAX),
  courseId: readId(params, "courseId"),
  academicYear: readOption(params, "academicYear", YEAR_LABEL),
  semester: readOption(params, "semester", SEMESTER_LABEL),
  rating: readOption(params, "rating", RATING_LABEL),
});

// E-1 후기 관리
function AdminReviews() {
  const list = useAdminList({ fetchPage: getAdminReviews, readFilters });
  const courses = useCourseOptions();
  const [expandedId, setExpandedId] = useState(null);
  const [target, setTarget] = useState(null); // 삭제 확인 중인 후기

  const handleDelete = async () => {
    let message = "후기를 삭제했어요.";
    try {
      await deleteAdminReview(target.reviewId);
    } catch (error) {
      if (error.code !== "COURSE_REVIEW_NOT_FOUND") throw error;
      message = "이미 삭제된 후기예요. 목록을 새로 불러왔어요.";
    }
    setTarget(null);
    list.setNotice(message);
    list.reload();
  };

  return (
    <div className={styles.page}>
      <p className={styles.code}>E-1</p>
      <h1 className={styles.title}>후기 관리</h1>
      <p className={styles.desc}>
        등록된 강의 후기를 확인하고 삭제합니다. 후기는 익명이라 작성자는 표시되지
        않습니다.
      </p>

      {/* 뒤로 가기 등으로 주소의 조건이 바뀌면 key로 입력값도 맞춘다. */}
      <ReviewFilters
        key={list.filterKey}
        initial={list.filters}
        courses={courses}
        onSearch={list.search}
      />

      <Notice message={list.notice} onClose={() => list.setNotice(null)} />
      <ListToolbar list={list} />

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>등록일</th>
              <th>강의</th>
              <th>교수</th>
              <th>학기</th>
              <th>평점</th>
              <th>내용</th>
              <th>처리</th>
            </tr>
          </thead>
          <ListBody
            list={list}
            columnCount={7}
            emptyText={
              list.hasFilter
                ? "조건에 맞는 후기가 없어요."
                : "등록된 후기가 없어요."
            }
          >
            {list.items.map((review) => {
              const expanded = expandedId === review.reviewId;
              return (
                <tr key={review.reviewId}>
                  <td>{formatDate(review.createdAt)}</td>
                  <td>{review.courseName}</td>
                  <td>{review.professorName}</td>
                  <td>{formatSemester(review)}</td>
                  <td>{RATING_LABEL[review.rating] ?? "-"}</td>
                  <td className={styles.contentCell}>
                    {review.content ? (
                      <button
                        type="button"
                        className={`${styles.content} ${expanded ? styles.contentExpanded : ""}`}
                        onClick={() =>
                          setExpandedId(expanded ? null : review.reviewId)
                        }
                        aria-expanded={expanded}
                        title={expanded ? "접기" : "전체 내용 보기"}
                      >
                        {review.content}
                      </button>
                    ) : (
                      "-"
                    )}
                  </td>
                  <td>
                    <button
                      type="button"
                      className={styles.deleteButton}
                      onClick={() => setTarget(review)}
                    >
                      삭제
                    </button>
                  </td>
                </tr>
              );
            })}
          </ListBody>
        </table>
      </div>

      <Pagination list={list} />

      <p className={styles.footnote}>
        정렬: 최근 등록 순 · 내용을 누르면 전체를 볼 수 있어요
      </p>

      {target && (
        <ConfirmDialog
          title="후기를 삭제할까요?"
          confirmLabel="삭제"
          onConfirm={handleDelete}
          onClose={() => setTarget(null)}
        >
          <p className={styles.dialogMeta}>
            {target.courseName} · {target.professorName} ·{" "}
            {formatSemester(target)} · 평점 {RATING_LABEL[target.rating] ?? "-"}
          </p>
          {target.content && (
            <p className={styles.dialogContent}>{target.content}</p>
          )}
          <p className={styles.dialogWarning}>삭제한 후기는 되돌릴 수 없어요.</p>
        </ConfirmDialog>
      )}
    </div>
  );
}

function ReviewFilters({ initial, courses, onSearch }) {
  const [draft, setDraft] = useState(initial);

  const change = (event) => {
    const { name, value } = event.target;
    setDraft((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch({ ...draft, keyword: draft.keyword.trim() });
  };

  return (
    <form className={styles.filters} onSubmit={handleSubmit}>
      <input
        type="search"
        name="keyword"
        className={styles.input}
        placeholder="본문 키워드"
        aria-label="본문 키워드"
        maxLength={KEYWORD_MAX}
        value={draft.keyword}
        onChange={change}
      />
      <FilterSelect
        name="courseId"
        label="강의"
        value={draft.courseId}
        options={courses.options}
        onChange={change}
        wide
      />
      <FilterSelect
        name="academicYear"
        label="연도"
        value={draft.academicYear}
        options={Object.entries(YEAR_LABEL)}
        onChange={change}
      />
      <FilterSelect
        name="semester"
        label="학기"
        value={draft.semester}
        options={Object.entries(SEMESTER_LABEL)}
        onChange={change}
      />
      <FilterSelect
        name="rating"
        label="평점"
        value={draft.rating}
        options={Object.entries(RATING_LABEL)}
        onChange={change}
      />
      <button type="submit" className={styles.primaryButton}>
        조회
      </button>
      {courses.failed && (
        <p className={styles.filterError}>
          강의 목록을 불러오지 못해 강의 필터를 쓸 수 없어요.
        </p>
      )}
    </form>
  );
}

export default AdminReviews;
