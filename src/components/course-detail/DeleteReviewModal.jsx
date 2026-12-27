import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { Trash2, X } from "lucide-react";

import cx from "../course-list/cx";
import styles from "./ReportModal.module.css";

// 내 후기 삭제 창 (두 단계, 신고 창과 같은 모양)
// - step "confirm": 삭제할지 묻기 → 삭제하기를 누르면 onConfirm
// - step "done": 삭제 완료 안내 → 후기 목록으로
export default function DeleteReviewModal({ step, reviewLabel, onConfirm, onClose }) {
  const titleId = useId();
  const mainButtonRef = useRef(null);
  const isDone = step === "done";

  // 단계가 바뀔 때마다 주 버튼에 포커스
  useEffect(() => {
    mainButtonRef.current?.focus();
  }, [step]);

  // 창이 떠 있는 동안 뒤 페이지 스크롤 막기
  useEffect(() => {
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

  return createPortal(
    <div className={cx(styles.overlay, styles.blurred)}>
      <div
        className={styles.dialog}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={handleKeyDown}
      >
        <div className={styles.head}>
          <h2 id={titleId} className={styles.title}>
            <Trash2 size={20} strokeWidth={1.8} aria-hidden="true" />
            {isDone ? "내 후기가 삭제되었습니다" : "내 후기를 삭제할까요?"}
          </h2>
          <button type="button" className={styles.close} onClick={onClose} aria-label="닫기">
            <X size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <p className={styles.body}>
          선택한 후기: <strong>{reviewLabel}</strong>
          <br />
          {isDone ? "내 후기가 목록에서 삭제되었습니다" : "삭제한 후기는 복구할 수 없습니다"}
        </p>

        {isDone ? (
          <div className={cx(styles.actions, styles.single)}>
            <button type="button" ref={mainButtonRef} className={styles.confirmButton} onClick={onClose}>
              후기 목록으로
            </button>
          </div>
        ) : (
          <div className={styles.actions}>
            <button type="button" className={styles.cancelButton} onClick={onClose}>
              취소
            </button>
            <button type="button" ref={mainButtonRef} className={styles.confirmButton} onClick={onConfirm}>
              삭제하기
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
