import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Wifi, WifiOff, X } from "lucide-react";

import useIsOnline from "../../hooks/useIsOnline";
import CheckCircleIcon from "./CheckCircleIcon";
import styles from "./OfflineModal.module.css";

const DOT_OPACITIES = [1, 0.7, 0.5, 0.3, 0.15, 0.08, 1, 0.7, 0.5, 0.3, 0.15, 0.08];
const CHECKING_MS = 1500; // 다시 시도를 누른 뒤 연결을 기다리는 시간
const RESTORED_MS = 3000; // 연결 복구 안내를 보여 주는 시간

// 인터넷 연결이 끊기면 뜨는 안내 창
// view: offline(끊김) → checking(다시 시도 중) → restored(복구됨), null이면 닫힘
export default function OfflineModal() {
  const isOnline = useIsOnline();
  const [wasOnline, setWasOnline] = useState(isOnline);
  const [view, setView] = useState(isOnline ? null : "offline");

  // 연결 상태가 바뀐 순간 화면 전환. 창을 닫아 둔 상태면 복구 안내는 띄우지 않음
  if (isOnline !== wasOnline) {
    setWasOnline(isOnline);
    if (!isOnline) setView("offline");
    else if (view) setView("restored");
  }

  useEffect(() => {
    if (view !== "checking" && view !== "restored") return;

    const timer = setTimeout(
      () => setView(view === "checking" ? "offline" : null),
      view === "checking" ? CHECKING_MS : RESTORED_MS,
    );
    return () => clearTimeout(timer);
  }, [view]);

  if (!view) return null;

  return (
    <OfflineDialog
      view={view}
      onRetry={() => setView("checking")}
      onClose={() => setView(null)}
    />
  );
}

function OfflineDialog({ view, onRetry, onClose }) {
  const titleId = useId();
  const descId = useId();
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const { pathname } = useLocation();
  const hasHeader = !pathname.startsWith("/admin"); // 관리자 화면에는 공용 헤더가 없음
  const isRestored = view === "restored";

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

  // 누른 버튼이 사라지므로 키보드 포커스를 닫기 버튼으로 옮김
  const handleRetry = () => {
    closeRef.current?.focus();
    onRetry();
  };

  return (
    <dialog
      ref={dialogRef}
      className={`${styles.dialog} ${hasHeader ? styles.belowHeader : ""}`}
      role="alertdialog"
      aria-labelledby={titleId}
      aria-describedby={descId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <button
        ref={closeRef}
        type="button"
        className={styles.closeButton}
        aria-label="닫기"
        onClick={onClose}
      >
        <X size={20} />
      </button>

      <span className={styles.icon} aria-hidden="true">
        {isRestored ? (
          <Wifi size={28} strokeWidth={1.8} />
        ) : (
          <WifiOff size={28} strokeWidth={1.8} />
        )}
      </span>

      <h2 id={titleId} className={styles.title}>
        {isRestored ? "인터넷 연결이 원활해졌어요" : "잠시 연결이 원활하지 않아요"}
      </h2>
      <p id={descId} className={styles.desc}>
        {isRestored
          ? "다시 시도해주세요"
          : "인터넷 연결을 확인하거나 잠시 후 다시 시도해주세요"}
      </p>

      {view === "offline" && (
        <div className={styles.actions}>
          <button type="button" className={styles.secondary} onClick={onClose}>
            닫기
          </button>
          <button type="button" className={styles.primary} onClick={handleRetry}>
            다시 시도
          </button>
        </div>
      )}

      {view === "checking" && (
        <svg
          className={styles.spinner}
          viewBox="0 0 52 52"
          role="status"
          aria-label="연결을 확인하고 있어요"
        >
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
      )}

      {isRestored && (
        <span className={styles.restored} aria-hidden="true">
          <CheckCircleIcon />
        </span>
      )}
    </dialog>
  );
}
