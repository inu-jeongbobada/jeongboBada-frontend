import styles from "./StarRating.module.css";

const STARS = [1, 2, 3, 4, 5];

// 끝이 뾰족하고 가는 네 방향 별
function StarIcon({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 0 Q13 11 24 12 Q13 13 12 24 Q11 13 0 12 Q11 11 12 0 Z" fill="currentColor" />
    </svg>
  );
}

function StarRow({ size }) {
  return STARS.map((star) => <StarIcon key={star} size={size} />);
}

// 별점 표시 (회색 별 위에 진한 별을 평점 비율만큼 잘라서 겹침)
export default function StarRating({ rating, size = 22 }) {
  const percent = Math.min(Math.max(rating / 5, 0), 1) * 100;
  const gap = Math.round(size * 0.45); // 별 크기에 맞춰 간격도 조절

  return (
    <span className={styles.stars} role="img" aria-label={`별점 5점 중 ${rating.toFixed(1)}점`}>
      <span className={styles.empty} style={{ gap }}>
        <StarRow size={size} />
      </span>
      <span className={styles.filled} style={{ gap, width: `${percent}%` }}>
        <StarRow size={size} />
      </span>
    </span>
  );
}
