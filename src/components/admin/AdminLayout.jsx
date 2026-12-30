import { useCallback, useEffect, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useNavigate,
  useOutletContext,
} from "react-router-dom";

import styles from "./AdminLayout.module.css";
import logoImg from "../../assets/admin/logo.svg";
import dashboardIcon from "../../assets/admin/menu-dashboard.svg";
import verificationsIcon from "../../assets/admin/menu-verifications.svg";
import membersIcon from "../../assets/admin/menu-members.svg";
import coursesIcon from "../../assets/admin/menu-courses.svg";
import reviewsIcon from "../../assets/admin/menu-reviews.svg";
import materialsIcon from "../../assets/admin/menu-materials.svg";
import { clearMeCache, getVerifications } from "../../api/admin";
import { logout } from "../../api/auth";
import logError from "../../utils/logError";
import { ConfirmDialog } from "./AdminListParts";
import AdminWave from "./AdminWave";

const MENUS = [
  { label: "대시보드", path: "/admin", icon: dashboardIcon, end: true },
  {
    label: "가입 승인",
    path: "/admin/verifications",
    icon: verificationsIcon,
    badge: "pending",
  },
  { label: "회원 관리", path: "/admin/members", icon: membersIcon },
  { label: "강의·교수 관리", path: "/admin/courses", icon: coursesIcon },
  { label: "후기 관리", path: "/admin/reviews", icon: reviewsIcon },
  { label: "학습자료 관리", path: "/admin/materials", icon: materialsIcon },
];

function AdminLayout() {
  const navigate = useNavigate();
  const { me } = useOutletContext() ?? {};
  const [pendingCount, setPendingCount] = useState(null);
  const [loggingOut, setLoggingOut] = useState(false); // 로그아웃 확인 창

  // 사이드바 "가입 승인" 숫자 = 대기 목록 개수. 승인·반려 후 하위 화면에서 다시 부른다.
  const refreshPendingCount = useCallback(
    () =>
      getVerifications("PENDING")
        .then((list) =>
          setPendingCount(Array.isArray(list) ? list.length : null),
        )
        .catch(() => setPendingCount(null)),
    [],
  );

  useEffect(() => {
    refreshPendingCount();
  }, [refreshPendingCount]);

  // 서버 요청이 실패해도 이 브라우저에서는 로그아웃한다 (공용 Header와 같은 동작).
  const handleLogout = async () => {
    try {
      await logout(localStorage.getItem("refreshToken"));
    } catch (error) {
      logError("로그아웃 요청 실패:", error);
    }
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    clearMeCache();
    navigate("/", { replace: true });
  };

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <Link to="/" className={styles.brand} title="사이트로 이동">
          <img src={logoImg} alt="" className={styles.logo} />
          <div>
            <p className={styles.brandName}>정보바다</p>
            <p className={styles.brandSub}>관리자</p>
          </div>
        </Link>

        <nav className={styles.nav} aria-label="관리자 메뉴">
          {MENUS.map((menu) => (
            <NavLink
              key={menu.path}
              to={menu.path}
              end={menu.end}
              className={({ isActive }) =>
                `${styles.menu} ${isActive ? styles.active : ""}`
              }
            >
              <span
                className={styles.menuIcon}
                style={{ maskImage: `url("${menu.icon}")` }}
                aria-hidden="true"
              />
              {menu.label}
              {menu.badge === "pending" && pendingCount > 0 && (
                <span
                  className={styles.badge}
                  aria-label={`대기 ${pendingCount}건`}
                >
                  {pendingCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className={styles.footer}>
          <span>{me?.nickname ? `${me.nickname} · 관리자` : "관리자"}</span>
          <button
            type="button"
            className={styles.logoutButton}
            onClick={() => setLoggingOut(true)}
          >
            로그아웃
          </button>
        </div>
      </aside>

      <main className={styles.main}>
        <Outlet context={{ me, pendingCount, refreshPendingCount }} />
        <AdminWave />
      </main>

      {loggingOut && (
        <ConfirmDialog
          title="로그아웃할까요?"
          confirmLabel="로그아웃"
          onConfirm={handleLogout}
          onClose={() => setLoggingOut(false)}
        >
          <p className={styles.logoutText}>
            다음에 이용하려면 다시 로그인해야 해요.
          </p>
        </ConfirmDialog>
      )}
    </div>
  );
}

export default AdminLayout;
