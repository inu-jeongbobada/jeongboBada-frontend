import { useState } from "react";

import styles from "../../components/admin/AdminList.module.css";
import { getAdminUsers, unlockAdminUser } from "../../api/admin";
import {
  Badge,
  ConfirmDialog,
  DetailPane,
  FilterSelect,
  ListBody,
  ListFooter,
  ListToolbar,
  Notice,
} from "../../components/admin/AdminListParts";
import useAdminList from "../../components/admin/useAdminList";
import {
  formatDate,
  formatDateTime,
  readOption,
} from "../../components/admin/adminUtils";

const KEYWORD_MAX = 100;

const STATUS_LABEL = {
  ACTIVE: "활성",
  LOCKED: "로그인 잠금",
  PENDING: "승인 대기",
  REJECTED: "반려",
};

const STATUS_TONE = {
  ACTIVE: "blue",
  LOCKED: "red",
  PENDING: "purple",
  REJECTED: "red",
};

// keyword는 학번·이메일일 수 있어 주소에 남기지 않는다 (useAdminList의 privateKeyword).
const readFilters = (params) => ({
  keyword: "",
  status: readOption(params, "status", STATUS_LABEL),
});

// C-1 회원 관리
function AdminMembers() {
  const list = useAdminList({
    fetchPage: getAdminUsers,
    readFilters,
    privateKeyword: true,
  });
  const [selectedId, setSelectedId] = useState(null);
  const [unlocking, setUnlocking] = useState(false);

  const selected = list.items.find((member) => member.userId === selectedId);

  const handleUnlock = async () => {
    await unlockAdminUser(selected.userId);
    setUnlocking(false);
    list.setNotice(`${selected.nickname} 님의 로그인 잠금을 해제했어요.`);
    list.reload();
  };

  return (
    <div className={styles.page}>
      <p className={styles.code}>C-1</p>
      <h1 className={styles.title}>회원 관리</h1>

      <div className={styles.controls}>
        {/* 뒤로 가기 등으로 조건이 바뀌면 key로 입력값도 맞춘다. */}
        <MemberFilters
          key={list.filterKey}
          initial={list.filters}
          onSearch={list.search}
        />
        <ListToolbar list={list} />
      </div>

      <Notice message={list.notice} onClose={() => list.setNotice(null)} />

      <div className={styles.split}>
        <div className={styles.splitMain}>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>닉네임</th>
                  <th>학번</th>
                  <th>상태</th>
                  <th>가입일</th>
                  <th>후기</th>
                  <th>자료</th>
                </tr>
              </thead>
              <ListBody
                list={list}
                columnCount={6}
                emptyText={
                  list.hasFilter
                    ? "조건에 맞는 회원이 없어요. 학번과 이메일은 전체를 정확히 입력해 주세요."
                    : "회원이 없어요."
                }
              >
                {list.items.map((member) => (
                  <tr
                    key={member.userId}
                    className={
                      member.userId === selectedId ? styles.selectedRow : ""
                    }
                  >
                    <td>
                      <button
                        type="button"
                        className={styles.rowButton}
                        onClick={() => setSelectedId(member.userId)}
                        aria-pressed={member.userId === selectedId}
                      >
                        {member.nickname}
                      </button>
                    </td>
                    <td>{member.studentId}</td>
                    <td>
                      <StatusBadge status={member.status} />
                    </td>
                    <td>{formatDate(member.joinedAt)}</td>
                    <td>{member.reviewCount}</td>
                    <td>{member.materialCount}</td>
                  </tr>
                ))}
              </ListBody>
            </table>
          </div>
          <ListFooter list={list}>
            정렬: 최근 가입 순 · 닉네임은 일부만, 학번과 이메일은 전체를
            입력해야 검색돼요
          </ListFooter>
        </div>

        <DetailPane openKey={selectedId}>
          <section className={styles.panel} aria-label="회원 상세">
            {!selected ? (
              <p className={styles.panelEmpty}>
                목록에서 닉네임을 누르면 상세 정보가 표시돼요.
              </p>
            ) : (
              <>
                <div className={styles.panelHeader}>
                  <h2 className={styles.panelTitle}>{selected.nickname}</h2>
                  <StatusBadge status={selected.status} />
                </div>
                <dl className={styles.info}>
                  <dt>학번</dt>
                  <dd>{selected.studentId}</dd>
                  <dt>이메일</dt>
                  <dd>{selected.email ?? "-"}</dd>
                  <dt>가입일</dt>
                  <dd>{formatDate(selected.joinedAt)}</dd>
                  <dt>활동</dt>
                  <dd>
                    후기 {selected.reviewCount} · 자료 {selected.materialCount}
                  </dd>
                  {selected.lockedUntil && (
                    <>
                      <dt>잠금 종료</dt>
                      <dd>{formatDateTime(selected.lockedUntil)}</dd>
                    </>
                  )}
                </dl>
                <div className={styles.panelSection}>
                  <h3 className={styles.panelSubtitle}>계정 조치</h3>
                  <button
                    type="button"
                    className={`${styles.outlineButton} ${styles.blockButton}`}
                    onClick={() => setUnlocking(true)}
                    disabled={list.loading || selected.status !== "LOCKED"}
                  >
                    로그인 잠금 해제
                  </button>
                </div>
              </>
            )}
          </section>
        </DetailPane>
      </div>

      {unlocking && selected && (
        <ConfirmDialog
          title="로그인 잠금을 해제할까요?"
          confirmLabel="잠금 해제"
          onConfirm={handleUnlock}
          onClose={() => setUnlocking(false)}
        >
          <p className={styles.dialogMeta}>
            {selected.nickname} · {selected.studentId}
          </p>
          <p className={styles.dialogWarning}>
            로그인 실패 횟수도 0으로 돌아가고, 바로 다시 로그인할 수 있어요.
          </p>
        </ConfirmDialog>
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  return (
    <Badge tone={STATUS_TONE[status]}>{STATUS_LABEL[status] ?? status}</Badge>
  );
}

function MemberFilters({ initial, onSearch }) {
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
      <label className={styles.filterField}>
        <span>검색</span>
        <input
          type="search"
          name="keyword"
          className={styles.input}
          placeholder="학번, 닉네임, 이메일"
          maxLength={KEYWORD_MAX}
          value={draft.keyword}
          onChange={change}
        />
      </label>
      <FilterSelect
        name="status"
        label="상태"
        value={draft.status}
        options={Object.entries(STATUS_LABEL)}
        onChange={change}
        labeled
      />
      <button type="submit" className={styles.primaryButton}>
        조회
      </button>
      <button
        type="button"
        className={styles.outlineButton}
        onClick={() => {
          setDraft({ keyword: "", status: "" });
          onSearch({ keyword: "", status: "" });
        }}
      >
        초기화
      </button>
    </form>
  );
}

export default AdminMembers;
