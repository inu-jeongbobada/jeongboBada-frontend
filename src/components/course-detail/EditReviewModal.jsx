import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BookOpen, Pencil, X } from "lucide-react";

import styles from "./EditReviewModal.module.css";

const MAX_LENGTH = 500;
const formatDate = (date) => date.replaceAll("-", ".");

// 내가 쓴 후기 수정 창 (후기 내용만 수정 가능)
// - onSave(바뀐 내용)
export default function EditReviewModal({ course, review, writerLabel, onSave, onClose }) {
  const [content, setContent] = useState(review.content);
  const titleId = useId();
  const textareaRef = useRef(null);

  const trimmed = content.trim();
  const canSave = trimmed.length > 0 && trimmed !== review.content;

  // 열리면 입력칸 맨 끝에 커서, 뒤 페이지 스크롤 막기
  useEffect(() => {
    const textarea = textareaRef.current;
    textarea?.focus();
    textarea?.setSelectionRange(textarea.value.length, textarea.value.length);
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  // Esc는 이 창만 닫음 (뒤의 후기 목록 창까지 닫히지 않도록 전파 막기)
  const handleKeyDown = (event) => {
    if (event.key !== "Escape") return;
    event.stopPropagation();
    onClose();
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (canSave) onSave(trimmed);
  };

  return createPortal(
    <div className={styles.overlay}>
      <form
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={handleKeyDown}
        onSubmit={handleSubmit}
      >
        <div className={styles.head}>
          <div>
            <h2 id={titleId} className={styles.title}>
              <Pencil size={18} strokeWidth={1.8} aria-hidden="true" />
              후기 수정하기
            </h2>
            <p className={styles.subtitle}>작성한 후기 내용만 수정할 수 있습니다</p>
          </div>
          <button type="button" className={styles.close} onClick={onClose} aria-label="닫기">
            <X size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <div className={styles.course}>
          <BookOpen size={26} strokeWidth={1.5} aria-hidden="true" />
          <div>
            <p className={styles.courseName}>{course.name}</p>
            <p className={styles.courseMeta}>
              {course.professor} / {course.grade}학년 / {course.type} / {course.credits}학점
            </p>
          </div>
        </div>

        <div className={styles.editor}>
          <div className={styles.editorHead}>
            <span className={styles.writer}>
              {writerLabel} / {review.semester} / 평점 {review.rating}점
            </span>
            <span className={styles.dates}>
              <span>등록일 {formatDate(review.createdAt)}</span>
              {review.updatedAt && <span>수정일 {formatDate(review.updatedAt)}</span>}
            </span>
          </div>
          <label htmlFor={`${titleId}-content`} className={styles.srOnly}>
            후기 내용
          </label>
          <textarea
            id={`${titleId}-content`}
            ref={textareaRef}
            className={styles.textarea}
            value={content}
            maxLength={MAX_LENGTH}
            onChange={(event) => setContent(event.target.value)}
          />
          <p className={styles.counter} aria-live="polite">
            {content.length} / {MAX_LENGTH}
          </p>
        </div>

        <div className={styles.actions}>
          <button type="button" className={styles.cancelButton} onClick={onClose}>
            취소
          </button>
          <button type="submit" className={styles.saveButton} disabled={!canSave}>
            수정 완료
          </button>
        </div>
      </form>
    </div>,
    document.body,
  );
}
