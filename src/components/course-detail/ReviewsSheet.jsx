import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Pencil, X } from "lucide-react";

import {
  REVIEW_SORT_OPTIONS,
  sortReviews,
} from "../../pages/course/reviewUtils";
import Footer from "../Footer";
import HeaderWave from "./HeaderWave";
import ReviewCard from "./ReviewCard";
import SortStepper from "./SortStepper";
import StarRating from "./StarRating";
import styles from "./ReviewsSheet.module.css";

// 강의 후기 전체 목록 창
// 헤더 아래를 모두 덮음: 물결 → 강의 정보(흐린 페이지가 비치는 회색) → 후기 목록(흰 영역, 안에서 스크롤) → 하단 배너
export default function ReviewsSheet({
  course,
  reviews,
  anonymousNumbers,
  onClose,
  onWrite,
  onEdit,
  onDelete,
  onToggleLike,
}) {
  const [sort, setSort] = useState("latest");
  const sortedReviews = useMemo(
    () => sortReviews(reviews, sort),
    [reviews, sort],
  );

  const titleId = useId();
  const closeButtonRef = useRef(null);

  // 열리면 닫기 버튼에 포커스, 뒤 페이지 스크롤 막기
  useEffect(() => {
    closeButtonRef.current?.focus();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  const handleKeyDown = (event) => {
    if (event.key === "Escape") onClose();
  };

  return createPortal(
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.wave}>
        <HeaderWave />
      </div>

      <div className={styles.head}>
        <div className={styles.inner}>
          <div className={styles.titleRow}>
            <h2 id={titleId} className={styles.title}>
              강의 후기 전체 조회
            </h2>
            <button
              type="button"
              ref={closeButtonRef}
              className={styles.close}
              onClick={onClose}
              aria-label="후기 목록 닫기"
            >
              <X size={22} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
          {/* 강의 정보 · 별점 · 후기 작성하기를 한 줄에 모아 목록 공간을 넓힘 */}
          <div className={styles.courseHead}>
            <div className={styles.courseInfo}>
              <p className={styles.courseName}>{course.name}</p>
              <p className={styles.courseMeta}>
                {course.professor} / {course.grade}학년 / {course.type} / {course.credits}학점
              </p>
            </div>
            <div className={styles.courseSide}>
              <div className={styles.courseRating}>
                <StarRating rating={course.rating} size={24} />
                <span>{course.rating.toFixed(1)} / 5.0</span>
              </div>
              <button type="button" className={styles.writeButton} onClick={onWrite}>
                후기 작성하기
                <Pencil size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.body}>
        <div className={styles.inner}>
          <div className={styles.listHeader}>
            <h3 className={styles.count}>강의 후기 {reviews.length}개</h3>
            <SortStepper
              label="후기 정렬"
              options={REVIEW_SORT_OPTIONS}
              value={sort}
              onChange={setSort}
            />
          </div>

          {/* 후기 목록만 창 안에서 스크롤 */}
          <div className={styles.scroll}>
            {sortedReviews.length > 0 ? (
              <ul className={styles.list}>
                {sortedReviews.map((review) => (
                  <li key={review.id}>
                    <ReviewCard
                      compact
                      course={course}
                      review={review}
                      anonymousNumber={anonymousNumbers.get(review.id)}
                      onEdit={(content) => onEdit(review.id, content)}
                      onToggleLike={() => onToggleLike(review.id)}
                      onDelete={() => onDelete(review.id)}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.empty}>아직 등록된 후기가 없습니다</p>
            )}
          </div>
        </div>
      </div>

      <div className={styles.footer}>
        <Footer />
      </div>
    </div>,
    document.body,
  );
}
