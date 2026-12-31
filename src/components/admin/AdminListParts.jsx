// 관리자 목록 화면에서 함께 쓰는 부품
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown } from "lucide-react";

import styles from "./AdminList.module.css";
import { redirectOnAuthError } from "./adminUtils";

export function Notice({ message, onClose }) {
  if (!message) return null;
  return (
    <div className={styles.notice} role="status">
      <span>{message}</span>
      <button
        type="button"
        className={styles.noticeClose}
        onClick={onClose}
        aria-label="안내 닫기"
      >
        ×
      </button>
    </div>
  );
}

// 총 건수와 새로고침. 검색 조건 줄의 오른쪽 끝에 둔다.
export function ListToolbar({ list }) {
  return (
    <div className={styles.toolbar}>
      <span className={styles.total}>
        {!list.loading && list.data && `총 ${list.data.totalElements}건`}
      </span>
      <button
        type="button"
        className={styles.outlineButton}
        onClick={list.reload}
        disabled={list.loading}
      >
        새로고침
      </button>
    </div>
  );
}

// 불러오는 중·오류·결과 없음이면 안내 한 줄을, 아니면 children(목록)을 그린다.
export function ListBody({ list, columnCount, emptyText, children }) {
  let message = null;
  if (list.loading) {
    message =
      "불러오는 중이에요… (서버가 깨어나는 중이면 수십 초 걸릴 수 있어요)";
  } else if (list.error) {
    message = (
      <>
        <p className={styles.errorText}>{list.error.message}</p>
        <button
          type="button"
          className={styles.outlineButton}
          onClick={list.reload}
        >
          다시 시도
        </button>
      </>
    );
  } else if (list.items.length === 0) {
    message = emptyText;
  }

  return (
    <tbody>
      {message ? (
        <tr>
          <td colSpan={columnCount} className={styles.stateCell}>
            {message}
          </td>
        </tr>
      ) : (
        children
      )}
    </tbody>
  );
}

const PAGE_BUTTONS = 5; // 한 번에 보여줄 페이지 번호 수

function Pagination({ list }) {
  const { loading, page, changePage } = list;
  const totalPages = list.data?.totalPages ?? 0;
  if (loading || totalPages <= 1) return null;

  // 지금 페이지를 가운데 두고, 처음과 끝에서는 범위를 넘지 않게 한다.
  const count = Math.min(PAGE_BUTTONS, totalPages);
  const first = Math.min(
    Math.max(0, page - Math.floor(count / 2)),
    totalPages - count,
  );
  const pages = Array.from({ length: count }, (_, index) => first + index);

  return (
    <nav className={styles.pagination} aria-label="페이지 이동">
      <button
        type="button"
        className={styles.pageButton}
        onClick={() => changePage(page - 1)}
        disabled={page === 0}
        aria-label="이전 페이지"
      >
        &lt;
      </button>
      {pages.map((number) => (
        <button
          key={number}
          type="button"
          className={`${styles.pageButton} ${number === page ? styles.pageActive : ""}`}
          onClick={() => changePage(number)}
          aria-label={`${number + 1}페이지`}
          aria-current={number === page ? "page" : undefined}
        >
          {number + 1}
        </button>
      ))}
      <button
        type="button"
        className={styles.pageButton}
        onClick={() => changePage(page + 1)}
        disabled={page + 1 >= totalPages}
        aria-label="다음 페이지"
      >
        &gt;
      </button>
    </nav>
  );
}

// 표 아래 줄: 왼쪽 설명, 오른쪽 페이지 번호
export function ListFooter({ list, children }) {
  return (
    <div className={styles.listFooter}>
      <p className={styles.footnote}>{children}</p>
      <Pagination list={list} />
    </div>
  );
}

const BADGE_TONE = {
  blue: styles.badgeBlue,
  red: styles.badgeRed,
  purple: styles.badgePurple,
};

// tone이 없으면 회색
export function Badge({ tone, children }) {
  return (
    <span className={`${styles.badge} ${BADGE_TONE[tone] ?? ""}`}>
      {children}
    </span>
  );
}

// 목록 옆 상세 패널 자리. 화면이 좁아 패널이 표 아래에 있으면, 항목을 고를 때 패널로 이동한다.
export function DetailPane({ openKey, children }) {
  const paneRef = useRef(null);

  useEffect(() => {
    if (openKey == null) return;
    const pane = paneRef.current;
    const stacked = pane.offsetTop > pane.previousElementSibling.offsetTop;
    if (stacked) pane.scrollIntoView({ block: "start" });
  }, [openKey]);

  return (
    <div ref={paneRef} className={styles.detailPane}>
      {children}
    </div>
  );
}

// options: [[값, 표시 이름]]
// labeled: 이름을 선택칸 위에 따로 보여준다.
export function FilterSelect({
  name,
  label,
  value,
  options,
  onChange,
  wide,
  labeled,
}) {
  // 선택지를 아직 못 받았어도 주소로 들어온 조건이 "전체"로 보이지 않게 한다.
  const unknown = value && !options.some(([option]) => option === value);
  const select = (
    <div className={styles.selectWrap}>
      <select
        name={name}
        className={`${styles.select} ${wide ? styles.selectWide : ""}`}
        aria-label={label}
        value={value}
        onChange={onChange}
      >
        <option value="">{labeled ? "전체" : `${label} 전체`}</option>
        {unknown && (
          <option value={value}>
            {label} #{value}
          </option>
        )}
        {options.map(([option, text]) => (
          <option key={option} value={option}>
            {text}
          </option>
        ))}
      </select>
      <ChevronDown size={14} className={styles.selectIcon} aria-hidden="true" />
    </div>
  );
  if (!labeled) return select;
  return (
    <label className={styles.filterField}>
      <span>{label}</span>
      {select}
    </label>
  );
}

// showModal: 바깥 클릭·초점 이동을 막고 Esc로 닫는 동작을 브라우저가 처리한다.
export function AdminDialog({ title, busy, onClose, children }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
    >
      <h2 className={styles.dialogTitle}>{title}</h2>
      {children}
    </dialog>
  );
}

// 확인 창. onConfirm이 실패하면 창을 닫지 않고 오류를 보여준다. danger: 되돌릴 수 없는 작업
export function ConfirmDialog({
  title,
  confirmLabel,
  danger,
  onConfirm,
  onClose,
  children,
}) {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleConfirm = async () => {
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await onConfirm();
    } catch (requestError) {
      if (redirectOnAuthError(requestError, navigate)) return;
      setError(requestError);
      setSubmitting(false);
    }
  };

  return (
    <AdminDialog title={title} busy={submitting} onClose={onClose}>
      {children}
      {error && (
        <p className={styles.errorText} role="alert">
          {error.message}
        </p>
      )}
      <div className={styles.dialogActions}>
        <button
          type="button"
          className={styles.outlineButton}
          onClick={onClose}
          disabled={submitting}
        >
          취소
        </button>
        <button
          type="button"
          className={danger ? styles.dangerButton : styles.primaryButton}
          onClick={handleConfirm}
          disabled={submitting}
        >
          {submitting ? "처리하는 중…" : confirmLabel}
        </button>
      </div>
    </AdminDialog>
  );
}
