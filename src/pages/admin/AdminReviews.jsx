import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ChevronDown } from "lucide-react";

import styles from "./AdminReviews.module.css";
import {
  deleteAdminReview,
  getAdminCourses,
  getAdminReviews,
} from "../../api/admin";
import {
  formatDate,
  redirectOnAuthError,
} from "../../components/admin/adminUtils";

const PAGE_SIZE = 20;
const KEYWORD_MAX = 50;
const COLUMN_COUNT = 7;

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

// 주소의 검색 조건을 읽는다. 잘못된 값은 "전체"로 본다.
const readFilters = (params) => {
  const pick = (name, labels) => {
    const value = params.get(name);
    return Object.hasOwn(labels, value ?? "") ? value : "";
  };
  const courseId = params.get("courseId") ?? "";
  return {
    keyword: (params.get("keyword") ?? "").trim().slice(0, KEYWORD_MAX),
    courseId: /^\d+$/.test(courseId) ? courseId : "",
    academicYear: pick("academicYear", YEAR_LABEL),
    semester: pick("semester", SEMESTER_LABEL),
    rating: pick("rating", RATING_LABEL),
  };
};

// 주소의 page는 1부터, 서버의 page는 0부터
const readPage = (params) => {
  const page = Number(params.get("page"));
  return Number.isInteger(page) && page >= 1 && page <= 10000 ? page - 1 : 0;
};

const toParams = (filters, page = 0) => {
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value),
  );
  if (page > 0) params.page = String(page + 1);
  return params;
};

// E-1 후기 관리
function AdminReviews() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = readFilters(searchParams);
  const page = readPage(searchParams);
  const filterKey = JSON.stringify(filters);

  // 결과를 조회한 조건과 함께 저장해, 조건이 바뀌면 자연스럽게 "불러오는 중"이 된다.
  const [result, setResult] = useState({ key: null, data: null, error: null });
  const [courses, setCourses] = useState({ items: [], failed: false });
  const [reloadKey, setReloadKey] = useState(0);
  const [notice, setNotice] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [target, setTarget] = useState(null); // 삭제 확인 중인 후기

  const requestKey = `${filterKey}:${page}:${reloadKey}`;
  const loading = result.key !== requestKey;
  const items = result.data?.items ?? [];
  const totalPages = result.data?.totalPages ?? 0;

  useEffect(() => {
    let ignore = false;
    const currentFilters = JSON.parse(filterKey);

    getAdminReviews({ ...currentFilters, page, size: PAGE_SIZE })
      .then((data) => {
        if (ignore) return;
        // 마지막 페이지의 후기를 모두 지운 경우처럼 없는 페이지면 마지막 페이지로 옮긴다.
        if (data.totalPages > 0 && page >= data.totalPages) {
          setSearchParams(toParams(currentFilters, data.totalPages - 1), {
            replace: true,
          });
          return;
        }
        setResult({ key: requestKey, data, error: null });
      })
      .catch((error) => {
        if (ignore || redirectOnAuthError(error, navigate)) return;
        setResult({ key: requestKey, data: null, error });
      });

    return () => {
      ignore = true;
    };
  }, [filterKey, page, requestKey, navigate, setSearchParams]);

  // 강의 필터 선택지. 실패해도 목록은 볼 수 있게 따로 처리한다.
  useEffect(() => {
    let ignore = false;
    getAdminCourses()
      .then((list) => {
        if (!ignore) setCourses({ items: list, failed: false });
      })
      .catch(() => {
        if (!ignore) setCourses({ items: [], failed: true });
      });
    return () => {
      ignore = true;
    };
  }, []);

  const reload = () => setReloadKey((key) => key + 1);

  const search = (nextFilters) => {
    setNotice(null);
    setSearchParams(toParams(nextFilters));
    reload();
  };

  const changePage = (nextPage) => {
    setNotice(null);
    setSearchParams(toParams(filters, nextPage));
  };

  const finishDelete = (message) => {
    setTarget(null);
    setNotice(message);
    reload();
  };

  const hasFilter = Object.values(filters).some(Boolean);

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
        key={filterKey}
        initial={filters}
        courses={courses}
        onSearch={search}
      />

      {notice && (
        <div className={styles.notice} role="status">
          <span>{notice}</span>
          <button
            type="button"
            className={styles.noticeClose}
            onClick={() => setNotice(null)}
            aria-label="안내 닫기"
          >
            ×
          </button>
        </div>
      )}

      <div className={styles.toolbar}>
        <span className={styles.total}>
          {!loading && result.data && `총 ${result.data.totalElements}건`}
        </span>
        <button
          type="button"
          className={styles.outlineButton}
          onClick={reload}
          disabled={loading}
        >
          새로고침
        </button>
      </div>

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
          <tbody>
            {loading && (
              <tr>
                <td colSpan={COLUMN_COUNT} className={styles.stateCell}>
                  불러오는 중이에요… (서버가 깨어나는 중이면 수십 초 걸릴 수 있어요)
                </td>
              </tr>
            )}

            {!loading && result.error && (
              <tr>
                <td colSpan={COLUMN_COUNT} className={styles.stateCell}>
                  <p className={styles.errorText}>{result.error.message}</p>
                  <button
                    type="button"
                    className={styles.outlineButton}
                    onClick={reload}
                  >
                    다시 시도
                  </button>
                </td>
              </tr>
            )}

            {!loading && !result.error && items.length === 0 && (
              <tr>
                <td colSpan={COLUMN_COUNT} className={styles.stateCell}>
                  {hasFilter
                    ? "조건에 맞는 후기가 없어요."
                    : "등록된 후기가 없어요."}
                </td>
              </tr>
            )}

            {!loading &&
              items.map((review) => {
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
          </tbody>
        </table>
      </div>

      {!loading && totalPages > 1 && (
        <nav className={styles.pagination} aria-label="페이지 이동">
          <button
            type="button"
            className={styles.outlineButton}
            onClick={() => changePage(page - 1)}
            disabled={page === 0}
          >
            이전
          </button>
          <span aria-current="page">
            {page + 1} / {totalPages}
          </span>
          <button
            type="button"
            className={styles.outlineButton}
            onClick={() => changePage(page + 1)}
            disabled={page + 1 >= totalPages}
          >
            다음
          </button>
        </nav>
      )}

      <p className={styles.footnote}>
        정렬: 최근 등록 순 · 내용을 누르면 전체를 볼 수 있어요
      </p>

      {target && (
        <DeleteDialog
          review={target}
          onClose={() => setTarget(null)}
          onDeleted={finishDelete}
        />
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

  const courseOptions = courses.items.map((course) => [
    String(course.courseId),
    course.hidden ? `${course.courseName} (숨김)` : course.courseName,
  ]);
  // 선택지를 아직 못 받았어도 주소로 들어온 강의 조건이 "전체"로 보이지 않게 한다.
  if (draft.courseId && !courseOptions.some(([id]) => id === draft.courseId)) {
    courseOptions.unshift([draft.courseId, `강의 #${draft.courseId}`]);
  }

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
        options={courseOptions}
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

function FilterSelect({ name, label, value, options, onChange, wide }) {
  return (
    <div className={styles.selectWrap}>
      <select
        name={name}
        className={`${styles.select} ${wide ? styles.selectWide : ""}`}
        aria-label={label}
        value={value}
        onChange={onChange}
      >
        <option value="">{label} 전체</option>
        {options.map(([optionValue, text]) => (
          <option key={optionValue} value={optionValue}>
            {text}
          </option>
        ))}
      </select>
      <ChevronDown size={14} className={styles.selectIcon} aria-hidden="true" />
    </div>
  );
}

function DeleteDialog({ review, onClose, onDeleted }) {
  const navigate = useNavigate();
  const dialogRef = useRef(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // showModal: 바깥 클릭·초점 이동을 막고 Esc로 닫는 동작을 브라우저가 처리한다.
  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  const handleDelete = async () => {
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await deleteAdminReview(review.reviewId);
      onDeleted("후기를 삭제했어요.");
    } catch (requestError) {
      if (redirectOnAuthError(requestError, navigate)) return;
      if (requestError.code === "COURSE_REVIEW_NOT_FOUND") {
        onDeleted("이미 삭제된 후기예요. 목록을 새로 불러왔어요.");
        return;
      }
      setError(requestError);
      setSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="delete-review-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!submitting) onClose();
      }}
    >
      <h2 id="delete-review-title" className={styles.dialogTitle}>
        후기를 삭제할까요?
      </h2>
      <p className={styles.dialogMeta}>
        {review.courseName} · {review.professorName} · {formatSemester(review)} ·
        평점 {RATING_LABEL[review.rating] ?? "-"}
      </p>
      {review.content && (
        <p className={styles.dialogContent}>{review.content}</p>
      )}
      <p className={styles.dialogWarning}>삭제한 후기는 되돌릴 수 없어요.</p>
      {error && (
        <p className={styles.errorText} role="alert">
          {error.message}
        </p>
      )}
      <div className={styles.dialogActions}>
        <button
          type="button"
          className={styles.outlineButton}
          onClick={onClose}
          disabled={submitting}
        >
          취소
        </button>
        <button
          type="button"
          className={styles.primaryButton}
          onClick={handleDelete}
          disabled={submitting}
        >
          {submitting ? "삭제하는 중…" : "삭제"}
        </button>
      </div>
    </dialog>
  );
}

export default AdminReviews;
