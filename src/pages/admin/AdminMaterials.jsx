import { useState } from "react";

import styles from "../../components/admin/AdminList.module.css";
import { deleteAdminMaterial, getAdminMaterials } from "../../api/admin";
import {
  ConfirmDialog,
  FilterSelect,
  ListBody,
  ListToolbar,
  Notice,
  Pagination,
} from "../../components/admin/AdminListParts";
import useAdminList from "../../components/admin/useAdminList";
import useCourseOptions from "../../components/admin/useCourseOptions";
import {
  formatDate,
  formatDocumentType,
  readId,
  readKeyword,
  readOption,
} from "../../components/admin/adminUtils";

const KEYWORD_MAX = 50;

const TYPE_LABEL = {
  LECTURE_NOTE: "강의 필기",
  SUMMARY: "개념·요약 정리",
  PROBLEM_SOLVING: "문제·풀이",
  OTHER: "기타",
};

const readFilters = (params) => ({
  keyword: readKeyword(params, KEYWORD_MAX),
  courseId: readId(params, "courseId"),
  materialType: readOption(params, "materialType", TYPE_LABEL),
});

const formatTypes = (types) =>
  (types ?? []).map((type) => TYPE_LABEL[type] ?? type).join(", ") || "-";

// 3250000 → "3.1MB", 1MB보다 작으면 KB
const formatFileSize = (bytes) => {
  if (bytes == null) return "-";
  const mb = bytes / 1024 / 1024;
  return mb >= 1
    ? `${mb.toFixed(1)}MB`
    : `${Math.max(1, Math.round(bytes / 1024))}KB`;
};

// G-1 학습자료 관리
function AdminMaterials() {
  const list = useAdminList({ fetchPage: getAdminMaterials, readFilters });
  const courses = useCourseOptions();
  const [target, setTarget] = useState(null); // 삭제 확인 중인 자료

  const handleDelete = async () => {
    let message = "학습자료를 삭제했어요.";
    try {
      await deleteAdminMaterial(target.materialId);
    } catch (error) {
      if (error.code !== "MATERIAL_NOT_FOUND") throw error;
      message = "이미 삭제된 자료예요. 목록을 새로 불러왔어요.";
    }
    setTarget(null);
    list.setNotice(message);
    list.reload();
  };

  return (
    <div className={styles.page}>
      <p className={styles.code}>G-1</p>
      <h1 className={styles.title}>학습자료 관리</h1>
      <p className={styles.desc}>
        등록된 학습자료를 확인하고 삭제합니다. 삭제하면 첨부 파일도 함께
        지워집니다.
      </p>

      {/* 뒤로 가기 등으로 주소의 조건이 바뀌면 key로 입력값도 맞춘다. */}
      <MaterialFilters
        key={list.filterKey}
        initial={list.filters}
        courses={courses}
        onSearch={list.search}
      />

      <Notice message={list.notice} onClose={() => list.setNotice(null)} />
      <ListToolbar list={list} />

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>등록일</th>
              <th>강의</th>
              <th>제목</th>
              <th>유형</th>
              <th>작성자</th>
              <th>파일</th>
              <th>처리</th>
            </tr>
          </thead>
          <ListBody
            list={list}
            columnCount={7}
            emptyText={
              list.hasFilter
                ? "조건에 맞는 학습자료가 없어요."
                : "등록된 학습자료가 없어요."
            }
          >
            {list.items.map((material) => (
              <tr key={material.materialId}>
                <td>{formatDate(material.createdAt)}</td>
                <td>{material.courseName}</td>
                <td className={styles.wrapCell}>{material.title}</td>
                <td className={styles.wrapCell}>
                  {formatTypes(material.materialTypes)}
                </td>
                <td>{material.nickname}</td>
                <td title={material.fileName}>
                  {formatDocumentType(material.fileType)} ·{" "}
                  {formatFileSize(material.fileSize)}
                </td>
                <td>
                  <button
                    type="button"
                    className={styles.deleteButton}
                    onClick={() => setTarget(material)}
                  >
                    삭제
                  </button>
                </td>
              </tr>
            ))}
          </ListBody>
        </table>
      </div>

      <Pagination list={list} />

      <p className={styles.footnote}>정렬: 최근 등록 순</p>

      {target && (
        <ConfirmDialog
          title="학습자료를 삭제할까요?"
          confirmLabel="삭제"
          onConfirm={handleDelete}
          onClose={() => setTarget(null)}
        >
          <p className={styles.dialogMeta}>
            {target.courseName} · {formatTypes(target.materialTypes)} · 작성자{" "}
            {target.nickname}
          </p>
          <p className={styles.dialogContent}>
            {target.title}
            {"\n"}
            {target.fileName} ({formatFileSize(target.fileSize)})
          </p>
          <p className={styles.dialogWarning}>
            첨부 파일도 함께 지워지고 되돌릴 수 없어요.
          </p>
        </ConfirmDialog>
      )}
    </div>
  );
}

function MaterialFilters({ initial, courses, onSearch }) {
  const [draft, setDraft] = useState(initial);

  const change = (event) => {
    const { name, value } = event.target;
    setDraft((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch({ ...draft, keyword: draft.keyword.trim() });
  };

  return (
    <form className={styles.filters} onSubmit={handleSubmit}>
      <input
        type="search"
        name="keyword"
        className={styles.input}
        placeholder="제목, 작성자 닉네임"
        aria-label="제목, 작성자 닉네임"
        maxLength={KEYWORD_MAX}
        value={draft.keyword}
        onChange={change}
      />
      <FilterSelect
        name="courseId"
        label="강의"
        value={draft.courseId}
        options={courses.options}
        onChange={change}
        wide
      />
      <FilterSelect
        name="materialType"
        label="유형"
        value={draft.materialType}
        options={Object.entries(TYPE_LABEL)}
        onChange={change}
      />
      <button type="submit" className={styles.primaryButton}>
        조회
      </button>
      {courses.failed && (
        <p className={styles.filterError}>
          강의 목록을 불러오지 못해 강의 필터를 쓸 수 없어요.
        </p>
      )}
    </form>
  );
}

export default AdminMaterials;
