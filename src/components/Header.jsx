import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { Search, UserRound, Lock, X } from "lucide-react";

import CheckCircleIcon from "./common/CheckCircleIcon";
import { LogoutIcon, MyInfoIcon, PasswordIcon } from "./ProfileMenuIcons";
import styles from "./Header.module.css";
import logoImg from "../assets/logo.png";
import logoNameImg from "../assets/logo-name.svg";

import { getMeCached, clearMeCache } from "../api/admin";
import { logout } from "../api/auth";
import getProfileImage from "../utils/getProfileImage";
import logError from "../utils/logError";

// 헤더 아래에 3초 동안 뜨는 알림
const TOASTS = {
  login: "로그인에 성공했습니다",
  logout: "로그아웃 되었어요",
  comingSoon: "내 정보 페이지는 준비 중이에요",
};

function Header() {
  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  // 다른 페이지에서 넘어온 알림은 라우터 state로 받음 (예: 로그인 성공 후 메인)
  const passedToast = location.state?.toast;
  const [toast, setToast] = useState(passedToast ?? null);

  const profileRef = useRef(null);

  const isLoggedIn = Boolean(localStorage.getItem("accessToken"));
  const isAdmin = user?.role === "ADMIN";
  const profileImage = getProfileImage(user?.studentId);

  useEffect(() => {
    if (!isLoggedIn) return;

    let ignore = false;

    getMeCached()
      .then((me) => {
        if (!ignore) setUser(me);
      })
      .catch(() => {});

    return () => {
      ignore = true;
    };
  }, [isLoggedIn]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
        setLogoutModalOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleLogout = async () => {
    if (logoutLoading) return;

    setLogoutLoading(true);

    const refreshToken = localStorage.getItem("refreshToken");

    try {
      await logout(refreshToken);
    } catch (error) {
      logError("로그아웃 요청 실패:", error);
    } finally {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");

      clearMeCache();

      setUser(null);
      setProfileOpen(false);
      setLogoutModalOpen(false);
      setLogoutLoading(false);

      setToast("logout");
      navigate("/", { replace: true, state: { toast: "logout" } });
    }
  };

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => setToast(null), 3000);

    return () => clearTimeout(timer);
  }, [toast]);

  // 새로고침하거나 뒤로 가도 알림이 다시 나오지 않도록 이동 상태 제거
  useEffect(() => {
    if (!passedToast) return;

    navigate(location.pathname, { replace: true, state: null });
  }, [passedToast, navigate, location.pathname]);

  return (
    <>
      <header className={styles.header}>
        <div className={styles.logo} onClick={() => navigate("/")}>
          <img src={logoImg} className={styles.logoImage} alt="정보바다" />
          <img src={logoNameImg} className={styles.logoName} alt="" />
        </div>

        <nav className={styles.nav}>
          <NavLink
            to="/"
            className={({ isActive }) => (isActive ? styles.active : "")}
          >
            홈
          </NavLink>

          <NavLink
            to="/professor/list"
            className={({ isActive }) => (isActive ? styles.active : "")}
          >
            교수님 정보
          </NavLink>

          <NavLink
            to="/course"
            className={({ isActive }) => (isActive ? styles.active : "")}
          >
            전공 강의평
          </NavLink>
        </nav>

        <div className={styles.actions}>
          {isAdmin && (
            <NavLink to="/admin" className={styles.adminButton}>
              관리자<span className={styles.adminButtonRest}> 페이지</span>
            </NavLink>
          )}

          <button type="button" className={styles.iconButton}>
            <Search size={24} strokeWidth={1.8} />
          </button>

          {isLoggedIn ? (
            <div className={styles.profileWrapper} ref={profileRef}>
              <button
                type="button"
                className={styles.profileButton}
                onClick={() => setProfileOpen((prev) => !prev)}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
              >
                {profileImage ? (
                  <img
                    src={profileImage}
                    className={styles.profileAvatar}
                    alt=""
                  />
                ) : (
                  <span className={styles.profileAvatar} />
                )}
                <span className={styles.profileNickname}>
                  {user?.nickname || "사용자"}님
                </span>
              </button>

              {profileOpen && (
                <div className={styles.profileDropdown}>
                  <div className={styles.profileInfo}>
                    {profileImage ? (
                      <img
                        src={profileImage}
                        className={styles.profileInfoAvatar}
                        alt=""
                      />
                    ) : (
                      <span className={styles.profileInfoAvatar} />
                    )}

                    <div className={styles.profileInfoText}>
                      <strong>{user?.nickname || "사용자"}</strong>
                      <span>{user?.email || ""}</span>
                    </div>
                  </div>

                  <div className={styles.profileMenu}>
                    {/* 내 정보 페이지가 아직 없어 "준비 중"으로 막음 */}
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        setToast("comingSoon");
                      }}
                    >
                      <MyInfoIcon />내 정보
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate("/password-reset");
                      }}
                    >
                      <PasswordIcon />
                      비밀번호 변경
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        setLogoutModalOpen(true);
                      }}
                    >
                      <LogoutIcon />
                      로그아웃
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <button
                type="button"
                className={styles.iconButton}
                onClick={() => setToast("comingSoon")}
              >
                <UserRound size={24} strokeWidth={1.8} />
              </button>

              <NavLink to="/login" className={styles.iconButton}>
                <Lock size={24} strokeWidth={1.8} />
              </NavLink>
            </>
          )}
        </div>
      </header>

      {logoutModalOpen && (
        <div className={styles.logoutOverlay}>
          <section
            className={styles.logoutModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="logoutTitle"
          >
            <button
              type="button"
              className={styles.logoutClose}
              aria-label="닫기"
              onClick={() => setLogoutModalOpen(false)}
              disabled={logoutLoading}
            >
              <X size={20} />
            </button>

            <h2 id="logoutTitle">로그아웃 할까요?</h2>
            <p>다음에 이용하려면 다시 로그인해야 해요</p>

            <div className={styles.logoutActions}>
              <button
                type="button"
                className={styles.logoutCancel}
                onClick={() => setLogoutModalOpen(false)}
                disabled={logoutLoading}
              >
                취소
              </button>

              <button
                type="button"
                className={styles.logoutConfirm}
                onClick={handleLogout}
                disabled={logoutLoading}
              >
                {logoutLoading ? "로그아웃 중..." : "로그아웃"}
              </button>
            </div>
          </section>
        </div>
      )}

      {(toast === "login" || toast === "logout") && (
        <div className={styles.toastDim} aria-hidden="true" />
      )}

      {TOASTS[toast] && (
        <div
          className={`${styles.toast} ${
            toast === "login" ? styles.loginToast : ""
          }`}
          role="status"
        >
          {toast !== "comingSoon" && <CheckCircleIcon size={18} />}
          {TOASTS[toast]}
        </div>
      )}
    </>
  );
}

export default Header;
