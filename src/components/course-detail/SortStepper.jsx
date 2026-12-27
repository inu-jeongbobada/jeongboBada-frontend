import { ChevronLeft, ChevronRight } from "lucide-react";

import styles from "./SortStepper.module.css";

// ‹ 이전 [현재] 다음 › 모양의 정렬 선택 (끝에서 넘기면 처음으로 돌아감)
// - options: { value, label } 배열
export default function SortStepper({ options, value, onChange, label = "정렬" }) {
  const count = options.length;
  const index = Math.max(0, options.findIndex((option) => option.value === value));
  const prev = options[(index - 1 + count) % count];
  const next = options[(index + 1) % count];

  return (
    <div className={styles.stepper} role="group" aria-label={label}>
      <button type="button" className={styles.arrow} onClick={() => onChange(prev.value)} aria-label="이전 정렬">
        <ChevronLeft size={16} aria-hidden="true" />
      </button>
      <button type="button" className={styles.side} onClick={() => onChange(prev.value)}>
        {prev.label}
      </button>
      <strong className={styles.current} aria-live="polite">
        {options[index].label}
      </strong>
      <button type="button" className={styles.side} onClick={() => onChange(next.value)}>
        {next.label}
      </button>
      <button type="button" className={styles.arrow} onClick={() => onChange(next.value)} aria-label="다음 정렬">
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
