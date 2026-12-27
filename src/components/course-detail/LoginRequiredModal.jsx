import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

import styles from "./LoginRequiredModal.module.css";

// 로그인하지 않은 사용자에게 보여 주는 안내 창
// - onBack: 돌아가기 / X / Esc
// - onLogin: 로그인 버튼
export default function LoginRequiredModal({ onBack, onLogin }) {
  const titleId = useId();
  const loginButtonRef = useRef(null);

  // 창이 뜨면 로그인 버튼에 포커스, 뒤쪽 페이지 스크롤 막기
  useEffect(() => {
    loginButtonRef.current?.focus();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  const handleKeyDown = (event) => {
    if (event.key === "Escape") onBack();
  };

  return (
    <div className={styles.overlay}>
      <div
        className={styles.dialog}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={handleKeyDown}
      >
        <div className={styles.head}>
          <div>
            <p className={styles.lead}>더 많은 정보가 궁금하다면,</p>
            <h2 id={titleId} className={styles.title}>
              로그인해 주세요!
            </h2>
          </div>
          <button type="button" className={styles.close} onClick={onBack} aria-label="닫고 돌아가기">
            <X size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <p className={styles.body}>
          본 페이지는 로그인이 필요합니다
          <br />
          로그인하면 강의 페이지로 이동합니다
        </p>

        <div className={styles.actions}>
          <button type="button" className={styles.backButton} onClick={onBack}>
            돌아가기
          </button>
          <button type="button" ref={loginButtonRef} className={styles.loginButton} onClick={onLogin}>
            로그인
          </button>
        </div>
      </div>
    </div>
  );
}
