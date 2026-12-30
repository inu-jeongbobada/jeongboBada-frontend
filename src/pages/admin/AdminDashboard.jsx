import { useEffect, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";

import styles from "./AdminDashboard.module.css";
import bannerWaveBack from "../../assets/admin/banner-wave-back.svg";
import bannerWaveFront from "../../assets/admin/banner-wave-front.svg";
import whale from "../../assets/admin/whale.svg";
import signupIcon from "../../assets/admin/metric-signup.svg";
import reviewIcon from "../../assets/admin/metric-review.svg";
import materialIcon from "../../assets/admin/metric-material.svg";
import membersIcon from "../../assets/admin/metric-members.svg";
import {
  getAdminMaterials,
  getAdminReviews,
  getAdminUsers,
  getVerifications,
} from "../../api/admin";
import {
  daysSince,
  formatDate,
  formatDateTime,
  formatDocumentType,
  redirectOnAuthError,
} from "../../components/admin/adminUtils";

const OLDEST_COUNT = 4; // 오래된 가입 신청에 보여줄 건수
const PAGE_SIZE = 50; // 서버가 한 번에 주는 최대 건수

// 오늘 등록된 건수와 전체 건수. 집계 API가 없어, 최신순 목록을 오늘 것이 끝날 때까지 읽어서 센다.
const countToday = async (fetchPage, dateKey) => {
  let today = 0;
  let page = 0;
  while (true) {
    const data = await fetchPage({ page, size: PAGE_SIZE });
    const items = data?.items ?? [];
    const count = items.filter((item) => daysSince(item[dateKey]) === 0).length;
    today += count;
    if (count < items.length || !data?.hasNext) {
      return { today, total: data?.totalElements ?? 0 };
    }
    page += 1;
  }
};

const loadDashboard = () =>
  Promise.allSettled([
    getVerifications("PENDING"),
    countToday(getAdminUsers, "joinedAt"),
    countToday(getAdminReviews, "createdAt"),
    countToday(getAdminMaterials, "createdAt"),
  ]);

const pendingMessage = (pending, loading) => {
  if (loading) return "처리할 일을 확인하고 있어요…";
  if (!pending) return "처리할 일을 불러오지 못했어요.";
  return pending.length > 0
    ? `지금 처리할 가입 승인이 ${pending.length}건 있어요.`
    : "지금 처리할 가입 승인이 없어요.";
};

// A-1 대시보드
function AdminDashboard() {
  const navigate = useNavigate();
  const { me } = useOutletContext() ?? {};
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState({ key: null, loadedAt: null, data: [] });

  const loading = result.key !== reloadKey;

  useEffect(() => {
    let ignore = false;

    loadDashboard().then((settled) => {
      if (ignore) return;
      const authError = settled.find(({ reason }) =>
        [401, 403].includes(reason?.status),
      );
      if (authError && redirectOnAuthError(authError.reason, navigate)) return;
      setResult({ key: reloadKey, loadedAt: new Date(), data: settled });
    });

    return () => {
      ignore = true;
    };
  }, [reloadKey, navigate]);

  // 일부만 실패하면 그 값만 null로 두고 나머지는 보여준다.
  const [pending, users, reviews, materials] = [0, 1, 2, 3].map((index) =>
    loading ? null : (result.data[index]?.value ?? null),
  );
  const failed =
    !loading && result.data.some(({ status }) => status === "rejected");
  const overdueCount = pending?.filter(
    (item) => daysSince(item.appliedAt) >= 2,
  ).length;

  const metrics = [
    { label: "신규 가입 신청", icon: signupIcon, value: users?.today },
    { label: "신규 후기", icon: reviewIcon, value: reviews?.today },
    { label: "신규 학습자료", icon: materialIcon, value: materials?.today },
    {
      label: "전체 회원",
      icon: membersIcon,
      value: users?.total,
      extra: users && `오늘 +${users.today}`,
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <p className={styles.code}>A-1</p>
          <h1 className={styles.title}>대시보드</h1>
        </div>
        <p className={styles.loadedAt}>
          기준 시각 ·{" "}
          {loading ? "불러오는 중…" : formatDateTime(result.loadedAt)}
        </p>
      </div>

      <section className={styles.banner}>
        <img src={bannerWaveBack} alt="" className={styles.bannerWave} />
        <img src={whale} alt="" className={styles.whale} />
        <img src={bannerWaveFront} alt="" className={styles.bannerWave} />
        <div className={styles.bannerText}>
          <h2>안녕하세요, {me?.nickname ?? "관리자"}님!</h2>
          <p>{pendingMessage(pending, loading)}</p>
        </div>
      </section>

      {failed && (
        <div className={styles.notice} role="alert">
          <span>일부 정보를 불러오지 못했어요.</span>
          <button
            type="button"
            className={styles.retryButton}
            onClick={() => setReloadKey((key) => key + 1)}
          >
            다시 시도
          </button>
        </div>
      )}

      <section className={`${styles.card} ${styles.pendingCard}`}>
        <div>
          <h2 className={styles.pendingLabel}>가입 승인 대기</h2>
          <p className={styles.pendingCount}>
            <strong>{pending?.length ?? "-"}</strong> 건
          </p>
          <p className={styles.pendingSub}>
            2일 경과 {overdueCount ?? "-"}건 · 사용자 안내 기준 1~2일
          </p>
        </div>
        <Link to="/admin/verifications" className={styles.primaryLink}>
          승인 처리하기
        </Link>
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>오늘 지표</h2>
        <ul className={styles.metrics}>
          {metrics.map((metric) => (
            <li key={metric.label} className={styles.metric}>
              <span className={styles.metricIcon}>
                <img src={metric.icon} alt="" />
              </span>
              <div>
                <p className={styles.metricLabel}>{metric.label}</p>
                <p className={styles.metricValue}>
                  <strong>{metric.value ?? "-"}</strong>
                  {metric.extra && <span>{metric.extra}</span>}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.card}>
        <div className={styles.cardHeader}>
          <h2 className={styles.cardTitle}>오래된 가입 신청</h2>
          <Link to="/admin/verifications" className={styles.moreLink}>
            전체 보기
          </Link>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>신청일</th>
                <th>닉네임</th>
                <th>서류</th>
                <th>경과</th>
              </tr>
            </thead>
            <tbody>
              {pending?.length > 0 ? (
                // 서버가 먼저 신청한 순서로 준다.
                pending.slice(0, OLDEST_COUNT).map((item) => (
                  <tr key={item.userId}>
                    <td>{formatDate(item.appliedAt)}</td>
                    <td>{item.nickname}</td>
                    <td>{formatDocumentType(item.documentType)}</td>
                    <td>{daysSince(item.appliedAt) ?? "-"}일</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className={styles.stateCell}>
                    {loading
                      ? "불러오는 중이에요… (서버가 깨어나는 중이면 수십 초 걸릴 수 있어요)"
                      : pending
                        ? "대기 중인 가입 신청이 없어요."
                        : "가입 신청을 불러오지 못했어요."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default AdminDashboard;
