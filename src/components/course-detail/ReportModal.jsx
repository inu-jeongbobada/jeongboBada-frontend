import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { CircleAlert, X } from "lucide-react";

import styles from "./ReportModal.module.css";

// 후기 신고 창 (두 단계)
// - step "confirm": 신고할지 묻기 → 확인을 누르면 onConfirm
// - step "done": 접수 완료 안내
export default function ReportModal({ step, reviewLabel, onConfirm, onClose }) {
  const titleId = useId();
  const confirmButtonRef = useRef(null);
  const isDone = step === "done";

  // 단계가 바뀔 때마다 확인 버튼에 포커스
  useEffect(() => {
    confirmButtonRef.current?.focus();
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
    <div className={styles.overlay}>
      <div
        className={styles.dialog}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={handleKeyDown}
      >
        <div className={styles.head}>
          <h2 id={titleId} className={styles.title}>
            <CircleAlert size={20} strokeWidth={1.8} aria-hidden="true" />
            {isDone ? "신고가 접수되었습니다" : "이 후기를 신고할까요?"}
          </h2>
          <button type="button" className={styles.close} onClick={onClose} aria-label="닫기">
            <X size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <p className={styles.body}>
          {isDone ? (
            <strong>{reviewLabel}</strong>
          ) : (
            <>
              선택한 후기: <strong>{reviewLabel}</strong>
            </>
          )}
          <br />
          {isDone ? "이 후기를 관리자가 검토합니다" : "이 후기의 검토를 요청합니다"}
        </p>

        <div className={styles.actions}>
          <button type="button" className={styles.cancelButton} onClick={onClose}>
            취소
          </button>
          <button
            type="button"
            ref={confirmButtonRef}
            className={styles.confirmButton}
            onClick={isDone ? onClose : onConfirm}
          >
            확인
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
