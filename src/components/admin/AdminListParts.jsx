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

// 총 건수와 새로고침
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

export function Pagination({ list }) {
  const { loading, page, changePage } = list;
  const totalPages = list.data?.totalPages ?? 0;
  if (loading || totalPages <= 1) return null;

  return (
    <nav className={styles.pagination} aria-label="페이지 이동">
      <button
        type="button"
        className={styles.outlineButton}
        onClick={() => changePage(page - 1)}
        disabled={page === 0}
      >
        이전
      </button>
      <span aria-current="page">
        {page + 1} / {totalPages}
      </span>
      <button
        type="button"
        className={styles.outlineButton}
        onClick={() => changePage(page + 1)}
        disabled={page + 1 >= totalPages}
      >
        다음
      </button>
    </nav>
  );
}

// options: [[값, 표시 이름]]
export function FilterSelect({ name, label, value, options, onChange, wide }) {
  // 선택지를 아직 못 받았어도 주소로 들어온 조건이 "전체"로 보이지 않게 한다.
  const unknown = value && !options.some(([option]) => option === value);
  return (
    <div className={styles.selectWrap}>
      <select
        name={name}
        className={`${styles.select} ${wide ? styles.selectWide : ""}`}
        aria-label={label}
        value={value}
        onChange={onChange}
      >
        <option value="">{label} 전체</option>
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

// 확인 창. onConfirm이 실패하면 창을 닫지 않고 오류를 보여준다.
export function ConfirmDialog({
  title,
  confirmLabel,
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
          className={styles.primaryButton}
          onClick={handleConfirm}
          disabled={submitting}
        >
          {submitting ? "처리하는 중…" : confirmLabel}
        </button>
      </div>
    </AdminDialog>
  );
}
