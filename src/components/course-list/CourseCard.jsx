import { Link } from "react-router-dom";

import styles from "./CourseCard.module.css";

// 강의 목록의 과목 카드 (누르면 강의 상세 페이지로 이동)
export default function CourseCard({ course }) {
  return (
    <Link to={`/course/${course.id}`} className={styles.card}>
      <h3 className={styles.name}>{course.name}</h3>
      <div className={styles.meta}>
        <span className={styles.professor}>{course.professor}</span>
        <span>
          {course.credits}학점 / {course.type}
        </span>
        <span className={styles.rating}>평점 {course.rating.toFixed(1)} / 5</span>
      </div>
    </Link>
  );
}
