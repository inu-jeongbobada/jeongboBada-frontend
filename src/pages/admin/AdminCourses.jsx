import { useState } from "react";

import styles from "../../components/admin/AdminList.module.css";
import { getAdminCoursePage } from "../../api/admin";
import {
  Badge,
  DetailPane,
  ListBody,
  ListFooter,
  ListToolbar,
  Notice,
} from "../../components/admin/AdminListParts";
import {
  CourseCreatePanel,
  CourseEditPanel,
} from "../../components/admin/CoursePanels";
import {
  CREDIT_LABEL,
  GRADE_LABEL,
  TYPE_LABEL,
} from "../../components/admin/courseForm";
import useAdminList from "../../components/admin/useAdminList";
import { readKeyword } from "../../components/admin/adminUtils";

const KEYWORD_MAX = 50;

const readFilters = (params) => ({
  keyword: readKeyword(params, KEYWORD_MAX),
});

// 가장 최근 학기의 담당 교수들. offerings는 최근 학기부터 온다.
const latestProfessors = ([latest, ...rest]) => {
  if (!latest) return "-";
  const names = [latest, ...rest]
    .filter(
      (offering) =>
        offering.academicYear === latest.academicYear &&
        offering.semester === latest.semester,
    )
    .map((offering) => offering.professor?.professorName ?? "-");
  return [...new Set(names)].join(", ");
};

// D-1 강의·교수 관리 (교수 관리는 API가 없어 강의만 다룬다)
function AdminCourses() {
  const list = useAdminList({ fetchPage: getAdminCoursePage, readFilters });
  const [panel, setPanel] = useState(null); // null | "create" | courseId

  const selected = list.items.find((course) => course.courseId === panel);

  const handleSaved = (message) => {
    list.setNotice(message);
    list.reload();
  };

  const handleCreated = (course) => {
    // 이름순 목록이라 다른 페이지에 있을 수 있어, 등록한 강의를 검색해서 보여준다.
    list.search({ keyword: course.courseName.slice(0, KEYWORD_MAX) });
    list.setNotice(`${course.courseName} 강의를 등록했어요.`);
    setPanel(course.courseId);
  };

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <p className={styles.code}>D-1</p>
          <h1 className={styles.title}>강의·교수 관리</h1>
        </div>
        <button
          type="button"
          className={styles.primaryButton}
          onClick={() => setPanel("create")}
        >
          강의 등록
        </button>
      </div>

      <Notice message={list.notice} onClose={() => list.setNotice(null)} />

      <div className={styles.split}>
        <div className={styles.splitMain}>
          <div className={styles.controls}>
            {/* 뒤로 가기 등으로 주소의 조건이 바뀌면 key로 입력값도 맞춘다. */}
            <CourseFilters
              key={list.filterKey}
              initial={list.filters}
              onSearch={list.search}
            />
            <ListToolbar list={list} />
          </div>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>강의명</th>
                  <th>교수</th>
                  <th>학년</th>
                  <th>구분</th>
                  <th>학점</th>
                  <th>노출</th>
                  <th aria-label="수정" />
                </tr>
              </thead>
              <ListBody
                list={list}
                columnCount={7}
                emptyText={
                  list.hasFilter
                    ? "조건에 맞는 강의가 없어요."
                    : "등록된 강의가 없어요."
                }
              >
                {list.items.map((course) => {
                  const latest = course.offerings[0];
                  return (
                    <tr
                      key={course.courseId}
                      className={
                        course.courseId === panel ? styles.selectedRow : ""
                      }
                    >
                      <td className={styles.wrapCell}>{course.courseName}</td>
                      <td className={styles.wrapCell}>
                        {latestProfessors(course.offerings)}
                      </td>
                      <td>{GRADE_LABEL[latest?.grade] ?? "-"}</td>
                      <td>{TYPE_LABEL[latest?.courseType] ?? "-"}</td>
                      <td>{CREDIT_LABEL[latest?.credits] ?? "-"}</td>
                      <td>
                        <Badge tone={course.hidden ? undefined : "blue"}>
                          {course.hidden ? "숨김" : "노출"}
                        </Badge>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={styles.rowActionButton}
                          onClick={() => setPanel(course.courseId)}
                          aria-label={`${course.courseName} 수정`}
                          aria-pressed={course.courseId === panel}
                        >
                          수정
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </ListBody>
            </table>
          </div>
          <ListFooter list={list}>
            정렬: 강의명 순 · 교수·학년·구분·학점은 가장 최근 학기 기준
          </ListFooter>
        </div>

        <DetailPane openKey={panel}>
          {panel === "create" ? (
            <CourseCreatePanel
              onClose={() => setPanel(null)}
              onCreated={handleCreated}
            />
          ) : selected ? (
            <CourseEditPanel
              key={selected.courseId}
              course={selected}
              onClose={() => setPanel(null)}
              onSaved={handleSaved}
            />
          ) : (
            <section className={styles.panel} aria-label="강의 상세">
              <p className={styles.panelEmpty}>
                목록에서 수정을 누르면 강의와 학기·분반을 고칠 수 있어요.
              </p>
            </section>
          )}
        </DetailPane>
      </div>
    </div>
  );
}

function CourseFilters({ initial, onSearch }) {
  const [keyword, setKeyword] = useState(initial.keyword);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch({ keyword: keyword.trim() });
  };

  return (
    <form className={styles.filters} onSubmit={handleSubmit}>
      <input
        type="search"
        name="keyword"
        className={styles.input}
        placeholder="강의명, 교수명"
        aria-label="강의명, 교수명"
        maxLength={KEYWORD_MAX}
        value={keyword}
        onChange={(event) => setKeyword(event.target.value)}
      />
      <button type="submit" className={styles.primaryButton}>
        조회
      </button>
    </form>
  );
}

export default AdminCourses;
