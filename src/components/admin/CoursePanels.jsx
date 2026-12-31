// 강의 관리의 오른쪽 패널 (강의 등록, 강의 수정)
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import listStyles from "./AdminList.module.css";
import styles from "./AdminForm.module.css";
import {
  createAdminCourse,
  createAdminOffering,
  updateAdminCourse,
  updateAdminOffering,
} from "../../api/admin";
import { AdminDialog } from "./AdminListParts";
import OfferingFields from "./OfferingFields";
import { redirectOnAuthError } from "./adminUtils";
import {
  GRADE_LABEL,
  SEMESTER_LABEL,
  toFormError,
  toOfferingDraft,
  toOfferingPayload,
} from "./courseForm";

// 입력값과 저장 상태를 관리한다. save가 실패하면 입력값을 그대로 두고 오류를 보여준다.
function useForm(initial, save) {
  const navigate = useNavigate();
  const [draft, setDraft] = useState(initial);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const change = (event) => {
    const { name, type, value, checked } = event.target;
    setDraft((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await save(draft);
    } catch (requestError) {
      if (redirectOnAuthError(requestError, navigate)) return;
      setError(toFormError(requestError));
    }
    setSubmitting(false);
  };

  return { draft, change, handleSubmit, submitting, error };
}

function FormActions({ form, onClose }) {
  return (
    <>
      {form.error && (
        <p className={styles.error} role="alert">
          {form.error}
        </p>
      )}
      <div className={listStyles.dialogActions}>
        <button
          type="button"
          className={listStyles.outlineButton}
          onClick={onClose}
          disabled={form.submitting}
        >
          취소
        </button>
        <button
          type="submit"
          className={listStyles.primaryButton}
          disabled={form.submitting}
        >
          {form.submitting ? "저장하는 중…" : "저장"}
        </button>
      </div>
    </>
  );
}

function CourseFields({ form }) {
  return (
    <>
      <label className={styles.field}>
        <span>강의명 *</span>
        <input
          name="courseName"
          maxLength={100}
          pattern=".*\S.*"
          title="강의명을 입력해 주세요"
          value={form.draft.courseName}
          onChange={form.change}
          required
        />
      </label>
      <label className={styles.field}>
        <span>강의 소개</span>
        <textarea
          name="courseDetail"
          rows={4}
          maxLength={2000}
          value={form.draft.courseDetail}
          onChange={form.change}
        />
      </label>
    </>
  );
}

// 강의 등록. 분반이 없는 강의는 사용자 목록에 나올 수 없어 첫 학기·분반을 함께 받는다.
export function CourseCreatePanel({ onClose, onCreated }) {
  const form = useForm(
    {
      courseCode: "",
      courseName: "",
      courseDetail: "",
      ...toOfferingDraft(null),
    },
    async ({ courseCode, courseName, courseDetail, ...offering }) => {
      const course = await createAdminCourse({
        courseCode: courseCode.trim(),
        courseName: courseName.trim(),
        courseDetail: courseDetail.trim(),
        offering: toOfferingPayload(offering),
      });
      onCreated(course);
    },
  );

  return (
    <section className={listStyles.panel} aria-label="강의 등록">
      <h2 className={listStyles.panelTitle}>강의 등록</h2>
      <form className={styles.form} onSubmit={form.handleSubmit}>
        <label className={styles.field}>
          <span>학수번호 * (분반 제외)</span>
          <input
            name="courseCode"
            maxLength={20}
            pattern=".*\S.*"
            title="학수번호를 입력해 주세요"
            placeholder="0004264"
            value={form.draft.courseCode}
            onChange={form.change}
            required
          />
        </label>
        <CourseFields form={form} />
        <h3 className={styles.sectionTitle}>첫 학기·분반</h3>
        <OfferingFields draft={form.draft} onChange={form.change} />
        <FormActions form={form} onClose={onClose} />
      </form>
    </section>
  );
}

export function CourseEditPanel({ course, onClose, onSaved }) {
  const [editing, setEditing] = useState(null); // 수정할 분반 또는 "new"
  const form = useForm(
    {
      courseName: course.courseName,
      courseDetail: course.courseDetail ?? "",
      visible: !course.hidden,
    },
    async ({ courseName, courseDetail, visible }) => {
      await updateAdminCourse(course.courseId, {
        courseName: courseName.trim(),
        courseDetail: courseDetail.trim(),
        hidden: !visible,
      });
      onSaved(`${courseName.trim()} 강의를 저장했어요.`);
    },
  );

  return (
    <section className={listStyles.panel} aria-label="강의 수정">
      <h2 className={listStyles.panelTitle}>강의 수정 · {course.courseName}</h2>
      <p className={styles.courseCode}>학수번호 {course.courseCode}</p>
      <form className={styles.form} onSubmit={form.handleSubmit}>
        <CourseFields form={form} />
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            name="visible"
            checked={form.draft.visible}
            onChange={form.change}
          />
          사용자 화면에 노출
        </label>
        <FormActions form={form} onClose={onClose} />
      </form>

      <div className={styles.offeringHeader}>
        <h3 className={styles.sectionTitle}>
          학기·분반 {course.offerings.length}개
        </h3>
        <button
          type="button"
          className={listStyles.outlineButton}
          onClick={() => setEditing("new")}
        >
          추가
        </button>
      </div>
      <ul className={styles.offerings}>
        {course.offerings.map((offering) => (
          <li key={offering.courseOfferingId}>
            <div>
              <p>
                {offering.academicYear}-{SEMESTER_LABEL[offering.semester]} ·{" "}
                {offering.section ?? "-"}분반 ·{" "}
                {offering.professor?.professorName ?? "-"}
              </p>
              <p className={styles.offeringMeta}>
                {GRADE_LABEL[offering.grade] ?? "-"} ·{" "}
                {offering.courseTime || "시간 미정"}
              </p>
            </div>
            <button
              type="button"
              className={listStyles.outlineButton}
              onClick={() => setEditing(offering)}
            >
              수정
            </button>
          </li>
        ))}
      </ul>

      {editing && (
        <OfferingDialog
          course={course}
          offering={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={(message) => {
            setEditing(null);
            onSaved(message);
          }}
        />
      )}
    </section>
  );
}

function OfferingDialog({ course, offering, onClose, onSaved }) {
  const form = useForm(toOfferingDraft(offering), async (draft) => {
    const payload = toOfferingPayload(draft);
    if (offering) {
      await updateAdminOffering(offering.courseOfferingId, payload);
      onSaved("학기·분반을 수정했어요.");
    } else {
      await createAdminOffering(course.courseId, payload);
      onSaved("학기·분반을 추가했어요.");
    }
  });

  return (
    <AdminDialog
      title={`${course.courseName} · 학기·분반 ${offering ? "수정" : "추가"}`}
      busy={form.submitting}
      onClose={onClose}
    >
      <form className={styles.form} onSubmit={form.handleSubmit}>
        <OfferingFields
          draft={form.draft}
          onChange={form.change}
          original={offering}
        />
        <FormActions form={form} onClose={onClose} />
      </form>
    </AdminDialog>
  );
}
