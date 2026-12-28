import cx from "../course-list/cx";
import styles from "./ReviewCard.module.css";

// 강의 후기 한 개
// - compact: 낮은 카드 (후기 전체 목록 창에서 한 화면에 더 많이 보이도록)
// - 공감·신고·수정·삭제 버튼은 API가 준비되면 추가
export default function ReviewCard({ review, anonymousNumber, compact = false }) {
  return (
    <article className={cx(styles.card, compact && styles.compact)}>
      <div className={styles.top}>
        <p className={styles.info}>
          익명 {anonymousNumber} / {review.semester} / 평점 {review.rating}점
        </p>
      </div>
      <p className={styles.content}>{review.content}</p>
    </article>
  );
}