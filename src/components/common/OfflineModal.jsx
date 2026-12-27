import { useId, useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { WifiOff } from "lucide-react";

import useIsOnline from "../../hooks/useIsOnline";
import styles from "./OfflineModal.module.css";

const DOT_OPACITIES = [1, 0.7, 0.5, 0.3, 0.15, 0.08, 1, 0.7, 0.5, 0.3, 0.15, 0.08];

// 인터넷 연결이 끊긴 동안 뜨는 안내 창
export default function OfflineModal() {
  const isOnline = useIsOnline();
  return isOnline ? null : <OfflineDialog />;
}

function OfflineDialog() {
  const titleId = useId();
  const descId = useId();
  const dialogRef = useRef(null);
  const { pathname } = useLocation();
  const hasHeader = !pathname.startsWith("/admin"); // 관리자 화면에는 공용 헤더가 없음

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
    };
  }, []);

  const blockEscape = (event) => {
    if (event.key === "Escape") event.preventDefault();
  };

  return (
    <dialog
      ref={dialogRef}
      className={`${styles.dialog} ${hasHeader ? styles.belowHeader : ""}`}
      role="alertdialog"
      aria-labelledby={titleId}
      aria-describedby={descId}
      onKeyDown={blockEscape}
      onCancel={(event) => event.preventDefault()}
    >
      <span className={styles.icon} aria-hidden="true">
        <WifiOff size={26} strokeWidth={1.8} />
      </span>
      <h2 id={titleId} className={styles.title}>
        잠시 연결이 원활하지 않아요
      </h2>
      <p id={descId} className={styles.desc}>
        인터넷 연결을 확인하거나 잠시 후 다시 시도해주세요
      </p>
      <svg className={styles.spinner} viewBox="0 0 52 52" aria-hidden="true">
        {DOT_OPACITIES.map((opacity, index) => (
          <circle
            key={index}
            cx="26"
            cy="4"
            r="3"
            opacity={opacity}
            transform={`rotate(${index * 30} 26 26)`}
          />
        ))}
      </svg>
    </dialog>
  );
}
