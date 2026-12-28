import { useEffect, useState } from "react";

import styles from "./AdminForm.module.css";
import { fetchProfessors } from "../../api/professors";
import {
  CREDIT_LABEL,
  EVALUATION_LABEL,
  GRADE_LABEL,
  ONLINE_LABEL,
  SEMESTER_LABEL,
  TYPE_LABEL,
} from "./courseForm";

// 학기·분반 입력 항목. 강의 등록과 분반 추가·수정에서 함께 쓴다.
// original: 수정 중인 분반. 서버가 빈 값을 "그대로 두기"로 처리하므로,
// 이미 값이 있는 성적평가·수업 방식은 "미정"으로 되돌리는 선택지를 숨긴다.
function OfferingFields({ draft, onChange, original }) {
  const [professors, setProfessors] = useState({ items: [], failed: false });

  useEffect(() => {
    let ignore = false;
    fetchProfessors()
      .then((items) => {
        if (!ignore) setProfessors({ items, failed: false });
      })
      .catch(() => {
        if (!ignore) setProfessors({ items: [], failed: true });
      });
    return () => {
      ignore = true;
    };
  }, []);

  const select = (name, label, labels) => (
    <LabeledSelect
      name={name}
      label={label}
      value={draft[name]}
      options={Object.entries(labels)}
      onChange={onChange}
      required
    />
  );

  const professorOptions = professors.items.map((professor) => [
    String(professor.id),
    professor.name,
  ]);
  // 교수 목록을 못 받았어도 원래 담당 교수는 보이게 한다.
  const current = original?.professor;
  if (
    current &&
    !professorOptions.some(([id]) => id === String(current.professorId))
  ) {
    professorOptions.unshift([
      String(current.professorId),
      current.professorName,
    ]);
  }

  return (
    <>
      <LabeledSelect
        name="professorId"
        label="담당 교수"
        value={draft.professorId}
        options={professorOptions}
        onChange={onChange}
        required
      />
      {professors.failed && (
        <p className={styles.error}>교수 목록을 불러오지 못했어요.</p>
      )}

      <div className={styles.row}>
        <label className={styles.field}>
          <span>연도 *</span>
          <input
            type="number"
            name="academicYear"
            min={2000}
            max={2100}
            value={draft.academicYear}
            onChange={onChange}
            required
          />
        </label>
        {select("semester", "학기", SEMESTER_LABEL)}
        <label className={styles.field}>
          <span>분반 *</span>
          <input
            name="section"
            inputMode="numeric"
            pattern="\d{3}"
            maxLength={3}
            title="숫자 3자리 (예: 001)"
            placeholder="001"
            value={draft.section}
            onChange={onChange}
            required
          />
        </label>
      </div>

      <div className={styles.row}>
        {select("grade", "학년", GRADE_LABEL)}
        {select("courseType", "구분", TYPE_LABEL)}
        {select("credits", "학점", CREDIT_LABEL)}
      </div>

      <label className={styles.field}>
        <span>강의 시간 *</span>
        <input
          name="courseTime"
          maxLength={255}
          pattern=".*\S.*"
          title="강의 시간을 입력해 주세요"
          placeholder="화 1-2A / 수 7-8A"
          value={draft.courseTime}
          onChange={onChange}
          required
        />
      </label>

      <div className={styles.row}>
        <LabeledSelect
          name="evaluationType"
          label="성적평가"
          value={draft.evaluationType}
          options={Object.entries(EVALUATION_LABEL)}
          onChange={onChange}
          hideEmpty={Boolean(original?.evaluationType)}
        />
        <LabeledSelect
          name="isOnline"
          label="수업 방식"
          value={draft.isOnline}
          options={Object.entries(ONLINE_LABEL)}
          onChange={onChange}
          hideEmpty={Boolean(original?.isOnline)}
        />
      </div>
    </>
  );
}

function LabeledSelect({
  name,
  label,
  value,
  options,
  onChange,
  required,
  hideEmpty,
}) {
  return (
    <label className={styles.field}>
      <span>
        {label}
        {required && " *"}
      </span>
      <select
        name={name}
        value={value}
        onChange={onChange}
        required={required}
      >
        {!hideEmpty && <option value="">{required ? "선택" : "미정"}</option>}
        {options.map(([option, text]) => (
          <option key={option} value={option}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

export default OfferingFields;
