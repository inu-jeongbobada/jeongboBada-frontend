import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { Pencil, X } from "lucide-react";

import cx from "../course-list/cx";
import styles from "./ReportModal.module.css";

// 후기 수정 완료 안내 창 (삭제 완료 창과 같은 모양)
export default function EditDoneModal({ reviewLabel, onClose }) {
  const titleId = useId();
  const mainButtonRef = useRef(null);

  useEffect(() => {
    mainButtonRef.current?.focus();
  }, []);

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
            <Pencil size={20} strokeWidth={1.8} aria-hidden="true" />
            내 후기가 수정되었습니다
          </h2>
          <button type="button" className={styles.close} onClick={onClose} aria-label="닫기">
            <X size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <p className={styles.body}>
          선택한 후기: <strong>{reviewLabel}</strong>
          <br />
          수정한 내용이 목록에 반영되었습니다
        </p>

        <div className={cx(styles.actions, styles.single)}>
          <button type="button" ref={mainButtonRef} className={styles.confirmButton} onClick={onClose}>
            후기 목록으로
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
