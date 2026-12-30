import { useState } from "react";

import styles from "../../components/admin/AdminList.module.css";
import { deleteAdminReview, getAdminReviews } from "../../api/admin";
import {
  ConfirmDialog,
  DetailPane,
  FilterSelect,
  ListBody,
  ListFooter,
  ListToolbar,
  Notice,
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
  const [selectedId, setSelectedId] = useState(null);
  const [target, setTarget] = useState(null); // 삭제 확인 중인 후기

  const selected = list.items.find((review) => review.reviewId === selectedId);

  const handleDelete = async () => {
    let message = "후기를 삭제했어요.";
    try {
      await deleteAdminReview(target.reviewId);
    } catch (error) {
      if (error.code !== "COURSE_REVIEW_NOT_FOUND") throw error;
      message = "이미 삭제된 후기예요. 목록을 새로 불러왔어요.";
    }
    setTarget(null);
    setSelectedId(null);
    list.setNotice(message);
    list.reload();
  };

  return (
    <div className={styles.page}>
      <p className={styles.code}>E-1</p>
      <h1 className={styles.title}>후기 관리</h1>

      <div className={styles.controls}>
        {/* 뒤로 가기 등으로 주소의 조건이 바뀌면 key로 입력값도 맞춘다. */}
        <ReviewFilters
          key={list.filterKey}
          initial={list.filters}
          courses={courses}
          onSearch={list.search}
        />
        <ListToolbar list={list} />
      </div>

      <Notice message={list.notice} onClose={() => list.setNotice(null)} />

      <div className={styles.split}>
        <div className={styles.splitMain}>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>등록일</th>
                  <th>강의</th>
                  <th>학기</th>
                  <th>평점</th>
                  <th>내용</th>
                </tr>
              </thead>
              <ListBody
                list={list}
                columnCount={5}
                emptyText={
                  list.hasFilter
                    ? "조건에 맞는 후기가 없어요."
                    : "등록된 후기가 없어요."
                }
              >
                {list.items.map((review) => {
                  const isSelected = review.reviewId === selectedId;
                  return (
                    <tr
                      key={review.reviewId}
                      className={isSelected ? styles.selectedRow : ""}
                    >
                      <td>{formatDate(review.createdAt)}</td>
                      <td className={styles.wrapCell}>{review.courseName}</td>
                      <td>{formatSemester(review)}</td>
                      <td>{RATING_LABEL[review.rating] ?? "-"}</td>
                      <td className={styles.contentCell}>
                        <button
                          type="button"
                          className={styles.content}
                          onClick={() => setSelectedId(review.reviewId)}
                          aria-pressed={isSelected}
                        >
                          {review.content || "(내용 없음)"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </ListBody>
            </table>
          </div>

          <ListFooter list={list}>
            정렬: 최근 등록 순 · 후기는 익명이라 작성자는 표시하지 않아요
          </ListFooter>
        </div>

        <DetailPane openKey={selectedId}>
          <section className={styles.panel} aria-label="후기 상세">
            {!selected ? (
              <p className={styles.panelEmpty}>
                목록에서 후기 내용을 누르면 전체 내용이 표시돼요.
              </p>
            ) : (
              <>
                <div className={styles.panelHeader}>
                  <h2 className={styles.panelTitle}>
                    {selected.courseName} · {formatSemester(selected)}
                  </h2>
                </div>
                <dl className={styles.info}>
                  <dt>교수</dt>
                  <dd>{selected.professorName}</dd>
                  <dt>평점</dt>
                  <dd>{RATING_LABEL[selected.rating] ?? "-"}</dd>
                  <dt>등록일</dt>
                  <dd>{formatDate(selected.createdAt)}</dd>
                </dl>
                <p className={styles.reviewContent}>
                  {selected.content || "(내용 없음)"}
                </p>
                <button
                  type="button"
                  className={`${styles.dangerButton} ${styles.blockButton}`}
                  onClick={() => setTarget(selected)}
                  disabled={list.loading}
                >
                  삭제
                </button>
              </>
            )}
          </section>
        </DetailPane>
      </div>

      {target && (
        <ConfirmDialog
          title="후기를 삭제할까요?"
          confirmLabel="삭제"
          danger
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
          <p className={styles.dialogWarning}>
            삭제한 후기는 되돌릴 수 없어요.
          </p>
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
