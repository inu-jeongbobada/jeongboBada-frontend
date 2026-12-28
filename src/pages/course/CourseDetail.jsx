import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Pencil } from "lucide-react";

import Footer from "../../components/Footer";
import Header from "../../components/Header";
import HeaderWave from "../../components/course-detail/HeaderWave";
import LoginRequiredModal from "../../components/course-detail/LoginRequiredModal";
import ReviewCard from "../../components/course-detail/ReviewCard";
import ReviewsSheet from "../../components/course-detail/ReviewsSheet";
import StarRating from "../../components/course-detail/StarRating";
import Dropdown from "../../components/course-list/Dropdown";
import cx from "../../components/course-list/cx";
import { fetchCourse } from "../../api/courses";
import { fetchReviews, fetchReviewSummary } from "../../api/reviews";
import useFetch from "../../hooks/useFetch";
import {
  REVIEW_SORT_OPTIONS,
  getAnonymousNumbers,
  sortReviews,
} from "./reviewUtils";
import styles from "./CourseDetail.module.css";

const TABS = [
  { key: "info", label: "강의 정보·후기" },
  { key: "materials", label: "학습자료" },
  { key: "compare", label: "강의 비교 · 준비 중", disabled: true },
  { key: "combine", label: "강의 조합 · 준비 중", disabled: true },
];

// 강의 리뷰 요약에 보여 줄 항목 (화면에서 왼쪽 위부터 가로 순서)
const SUMMARY_ITEMS = [
  { key: "attendance", label: "출결" },
  { key: "grading", label: "학점" },
  { key: "teamProject", label: "조모임" },
  { key: "exams", label: "시험 횟수" },
  { key: "assignments", label: "과제 횟수" },
  { key: "quiz", label: "퀴즈" },
];

const PREVIEW_REVIEW_COUNT = 3; // 상세 페이지에서 미리 보여 줄 후기 수 (전체는 후기 더 보기)

// 로그인 안내 창 사용 여부 
const REQUIRE_LOGIN = true;

// 강의 상세 조회 페이지 (/course/:id)
export default function CourseDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const professorId = searchParams.get("professorId");
  const { data: course, status } = useFetch(
    (signal) => fetchCourse(id, professorId, signal),
    [id, professorId],
  );

  const navigate = useNavigate();
  const location = useLocation();
  const isLoggedIn =
    !REQUIRE_LOGIN || Boolean(localStorage.getItem("accessToken")); // 공용 Header와 같은 기준
  const [isSheetOpen, setIsSheetOpen] = useState(false); // 후기 전체 목록 창이 열렸는지
  const isLocked = !isLoggedIn || isSheetOpen;

  // 이전 페이지가 있으면 뒤로, 주소로 바로 들어왔으면 강의 목록으로
  const goBack = () => {
    if (window.history.state?.idx > 0) navigate(-1);
    else navigate("/course/list");
  };

  // 로그인 후 돌아올 주소를 함께 넘김
  const goToLogin = () =>
    navigate("/login", { state: { from: location.pathname + location.search } });

  return (
    <div className={styles.page}>
      <Header />
      {/* 로그인 전이나 후기 목록 창이 열렸을 때는 내용을 흐리게 하고 누르거나 Tab으로 이동할 수 없게 막음 */}
      <div className={cx(isLocked && styles.locked)} inert={isLocked}>
        <HeaderWave />
        <main className={styles.main}>
          <div className={styles.container}>
            <h1 className={styles.title}>강의 상세 조회</h1>
            {status !== "done" ? (
              <div className={styles.emptyBox} role="status">
                <p className={styles.emptyTitle}>
                  {status === "loading" ? "강의를 불러오는 중이에요..." : "강의를 불러오지 못했어요"}
                </p>
              </div>
            ) : course ? (
              <CourseContent
                key={`${course.id}-${course.professorId}`}
                course={course}
                onSheetChange={setIsSheetOpen}
              />
            ) : (
              <CourseNotFound />
            )}
          </div>
        </main>
        <Footer />
      </div>
      {!isLoggedIn && (
        <LoginRequiredModal onBack={goBack} onLogin={goToLogin} />
      )}
    </div>
  );
}

function CourseNotFound() {
  return (
    <div className={styles.emptyBox}>
      <p className={styles.emptyTitle}>강의를 찾을 수 없습니다</p>
      <Link to="/course/list" className={styles.backLink}>
        강의 목록으로 돌아가기
      </Link>
    </div>
  );
}

function CourseContent({ course, onSheetChange }) {
  const [activeTab, setActiveTab] = useState("info");
    const { data: reviews, status: reviewsStatus } = useFetch(
    (signal) => fetchReviews(course.id, course.professorId, signal),
    [course.id, course.professorId],
  );
  const { data: summary, status: summaryStatus } = useFetch(
    (signal) => fetchReviewSummary(course.id, course.professorId, signal),
    [course.id, course.professorId],
  );

  return (
    <>
      {/* 강의 이름 / 정보 / 별점 */}
      <section className={styles.courseHead}>
        <div>
          <h2 className={styles.courseName}>{course.name}</h2>
          <p className={styles.courseMeta}>
            {course.professor} / {course.grade}학년 / {course.type} /{" "}
            {course.credits}학점
          </p>
        </div>
        {summary && (
          <div className={styles.courseRating}>
            <StarRating rating={summary.rating} size={40} />
            <span>{summary.rating.toFixed(1)} / 5.0</span>
          </div>
        )}
      </section>

      {/* 탭 */}
      <div className={styles.tabs} role="tablist" aria-label="강의 상세 메뉴">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            id={`tab-${tab.key}`}
            aria-selected={activeTab === tab.key}
            aria-controls="course-tab-panel"
            disabled={tab.disabled}
            className={cx(
              styles.tab,
              activeTab === tab.key && styles.tabActive,
            )}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div
        id="course-tab-panel"
        role="tabpanel"
        aria-labelledby={`tab-${activeTab}`}
      >
        {activeTab === "info" ? (
          <InfoTab
            course={course}
            reviews={reviews}
            reviewsStatus={reviewsStatus}
            summary={summary}
            summaryStatus={summaryStatus}
            onSheetChange={onSheetChange}
          />
        ) : (
          <MaterialsTab />
        )}
      </div>
    </>
  );
}

function InfoTab({ course, reviews, reviewsStatus, summary, summaryStatus, onSheetChange }) {
  const [sort, setSort] = useState("latest");
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const moreButtonRef = useRef(null);

  const courseReviews = useMemo(() => reviews ?? [], [reviews]);
  const anonymousNumbers = useMemo(
    () => getAnonymousNumbers(courseReviews),
    [courseReviews],
  );
  const previewReviews = useMemo(
    () => sortReviews(courseReviews, sort).slice(0, PREVIEW_REVIEW_COUNT),
    [courseReviews, sort],
  );

  const openSheet = () => {
    setIsSheetOpen(true);
    onSheetChange(true);
  };

  const closeSheet = () => {
    setIsSheetOpen(false);
    onSheetChange(false);
  };

  // 창이 닫혀 뒤 페이지가 다시 활성화되면 후기 더 보기 버튼으로 포커스를 돌려줌
  const wasSheetOpenRef = useRef(false);
  useEffect(() => {
    const justClosed = wasSheetOpenRef.current && !isSheetOpen;
    wasSheetOpenRef.current = isSheetOpen;
    if (!justClosed) return undefined;
    const timer = setTimeout(() => moreButtonRef.current?.focus());
    return () => clearTimeout(timer);
  }, [isSheetOpen]);

  // TODO: 후기 작성 페이지를 만들면 여기서 이동 (navigate)
  const goToWrite = () => {};

  return (
    <>
      {course.description && (
        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>강의 소개</h3>
          <p className={styles.description}>{course.description}</p>
        </section>
      )}

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>강의 리뷰 요약</h3>
        <ReviewSummary summary={summary} status={summaryStatus} />
      </section>

      <section className={styles.section}>
        <div className={styles.reviewHeader}>
          <h3 className={styles.sectionTitle}>
            강의 후기 {reviewsStatus === "done" ? courseReviews.length : "-"}개
          </h3>
          <Dropdown
            label="후기 정렬"
            options={REVIEW_SORT_OPTIONS}
            value={sort}
            onChange={setSort}
            includeAll={false}
            variant="sort"
          />
        </div>

        {reviewsStatus !== "done" ? (
          <div className={styles.emptyBox} role="status">
            <p className={styles.emptyTitle}>
              {reviewsStatus === "loading" ? "후기를 불러오는 중이에요..." : "후기를 불러오지 못했어요"}
            </p>
          </div>
        ) : previewReviews.length > 0 ? (
          <ul className={styles.reviewList}>
            {previewReviews.map((review) => (
              <li key={review.id}>
                <ReviewCard review={review} anonymousNumber={anonymousNumbers.get(review.id)} />
              </li>
            ))}
          </ul>
        ) : (
          <div className={styles.emptyBox}>
            <p className={styles.emptyTitle}>아직 등록된 후기가 없습니다</p>
            <p className={styles.emptyText}>첫 수강 후기를 남겨 주세요</p>
          </div>
        )}

        <div className={styles.reviewActions}>
          {/* 후기가 있으면 전체 후기 목록 창 열기 */}
          {courseReviews.length > 0 && (
            <button
              type="button"
              ref={moreButtonRef}
              className={styles.moreButton}
              onClick={openSheet}
            >
              후기 더 보기
            </button>
          )}
          <div className={styles.writeArea}>
            <button
              type="button"
              className={styles.writeButton}
              onClick={goToWrite}
            >
              후기 작성하기
              <Pencil size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {isSheetOpen && (
        <ReviewsSheet
          course={course}
          rating={summary?.rating}
          reviews={courseReviews}
          anonymousNumbers={anonymousNumbers}
          onClose={closeSheet}
          onWrite={goToWrite}
        />
      )}
    </>
  );
}

// 서버가 계산한 교수별 후기 요약 (후기가 3개보다 적으면 summary가 null)
function ReviewSummary({ summary, status }) {
  if (status !== "done") {
    return (
      <div className={styles.summaryEmpty} role="status">
        <p className={styles.emptyTitle}>
          {status === "loading" ? "요약을 불러오는 중이에요..." : "요약을 불러오지 못했어요"}
        </p>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className={styles.summaryEmpty}>
        <p className={styles.emptyTitle}>요약할 수 있는 후기가 부족합니다</p>
        <p className={styles.emptyText}>
          등록된 후기는 아래 목록에서 확인할 수 있습니다
        </p>
      </div>
    );
  }

  return (
    <dl className={styles.summary}>
      {SUMMARY_ITEMS.map(({ key, label }) => (
        <div key={key} className={styles.summaryItem}>
          <dt>{label}</dt>
          <dd>{summary[key] ?? "-"}</dd>
        </div>
      ))}
    </dl>
  );
}

function MaterialsTab() {
  return (
    <section className={styles.section}>
      <h3 className={styles.sectionTitle}>학습자료</h3>
      <div className={styles.emptyBox}>
        <p className={styles.emptyTitle}>등록된 학습자료가 없습니다</p>
        <p className={styles.emptyText}>
          학습자료가 올라오면 이곳에서 확인할 수 있습니다
        </p>
      </div>
    </section>
  );
}
