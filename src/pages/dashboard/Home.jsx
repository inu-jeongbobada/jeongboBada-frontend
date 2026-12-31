import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import BannerShader from "../../components/home/BannerShader";
import SiteNotice from "../../components/common/SiteNotice";
import HeaderWave from "../../components/course-detail/HeaderWave";
import styles from "./Home.module.css";
import arrowImg from "../../assets/home/arrow.svg";
import cardArrowImg from "../../assets/home/card-arrow.svg";
import cardWaveBackImg from "../../assets/home/card-wave-back.svg";
import cardWaveFrontImg from "../../assets/home/card-wave-front.svg";
import courseImg from "../../assets/home/card-course.svg";
import courseDotImg from "../../assets/home/card-course-dot.svg";
import courseShineImg from "../../assets/home/card-course-shine.svg";
import professorImg from "../../assets/home/card-professor.svg";
import reviewImg from "../../assets/home/card-review.svg";
import bellImg from "../../assets/home/notice-bell.svg";
import mailImg from "../../assets/home/notice-mail.svg";
import userImg from "../../assets/home/notice-user.svg";

// 바로가기 카드 (path가 없으면 아직 페이지가 없는 "준비 중" 카드)
const SHORTCUTS = [
  {
    title: "교수 정보",
    action: "바로가기",
    path: "/professor/list",
    icons: [{ image: professorImg, className: styles.professorIcon }],
  },
  {
    title: "강의 정보",
    action: "바로가기",
    path: "/course",
    icons: [
      { image: courseImg, className: styles.courseIcon },
      { image: courseShineImg, className: styles.courseShine },
      { image: courseDotImg, className: styles.courseDot },
    ],
  },
  {
    // TODO: 후기 작성 페이지가 생기면 path 추가
    title: "강의 후기",
    action: "작성하기",
    icons: [{ image: reviewImg, className: styles.reviewIcon }],
  },
];

function Main() {
  const navigate = useNavigate();

  const [noticePage, setNoticePage] = useState(0);
  const [slideDirection, setSlideDirection] = useState(null);

  const notices = [
    {
      id: 1,
      title: "문의는 이메일로 남겨주세요",
      description:
        "사이트에 없는 궁금한 정보나 정보 오류가 있다면 이메일로 문의 남겨주세요!",
      email: "정보바다 전용 이메일",
      icon: mailImg,
    },
    {
      id: 2,
      title: "정보바다 1차 배포",
      description:
        "안녕하세요! 드디어 정보바다의 1차 배포입니다. 대학생활에 필요한 다양한 정보를 한곳에서 편리하게 만나보세요.",
      icon: bellImg,
    },
    {
      id: 3,
      title: "추가 인원 상시 모집",
      description:
        "별도의 지원금은 제공되지 않으며, 활동에 따른 비용이 발생할 수 있습니다. 참여 및 비용 부담 가능 여부를 확인 후 지원해 주시기 바랍니다.",
      icon: userImg,
    },
    {
      id: 4,
      title: "새로운 서비스 준비 중",
      description:
        "학생들에게 필요한 새로운 기능과 서비스를 준비하고 있습니다.",
      icon: bellImg,
    },
    {
      id: 5,
      title: "문의는 이메일로 남겨주세요",
      description: "서비스 이용 중 궁금한 사항이 있다면 이메일로 문의해주세요.",
      icon: mailImg,
    },
    {
      id: 6,
      title: "정보바다 업데이트",
      description:
        "더 편리한 정보 제공을 위해 정보바다 서비스를 개선하고 있습니다.",
      icon: bellImg,
    },
  ];

  const visibleNotices = notices.slice(noticePage * 3, noticePage * 3 + 3);
  const totalNoticePages = Math.ceil(notices.length / 3);

  const slideClass = {
    next: styles.slideNext,
    prev: styles.slidePrev,
  }[slideDirection];

  const handlePreviousNotice = () => {
    setSlideDirection("prev");
    setNoticePage((current) =>
      current === 0 ? totalNoticePages - 1 : current - 1,
    );
  };

  const handleNextNotice = () => {
    setSlideDirection("next");
    setNoticePage((current) =>
      current === totalNoticePages - 1 ? 0 : current + 1,
    );
  };

  const handleSelectNotice = (index) => {
    if (index === noticePage) return;
    setSlideDirection(index > noticePage ? "next" : "prev");
    setNoticePage(index);
  };

  return (
    <div className={styles.page}>
      <Header />
      <section className={styles.hero}>
        <BannerShader />
        <div className={styles.heroWave}>
          <HeaderWave />
        </div>

        <div className={styles.heroContent}>
          <h1>DIVE INTO INFORMATION</h1>
          <p className={styles.heroSubTitle}>Discover, Connect, Explore</p>
          <p className={styles.heroDescription}>
            Endless information, countless possibilities
            <br />
            Take a deeper look and find something new
          </p>

          <button
            type="button"
            className={styles.diveButton}
            onClick={() => navigate("/about")}
          >
            DIVE
          </button>
        </div>
      </section>

      <section id="shortcut" className={styles.shortcutSection}>
        <div className={styles.container}>
          <div className={styles.shortcutTitle}>
            <h2>
              정보바다에 <strong>처음 오셨나요?</strong>
            </h2>
            <p>학생들이 자주 찾는 서비스예요</p>
          </div>

          <div className={styles.shortcutList}>
            {SHORTCUTS.map((shortcut, index) => (
              <button
                key={shortcut.title}
                type="button"
                className={styles.shortcutCard}
                // 물결 하나가 카드 3개에 이어지도록 카드 순서를 CSS에 전달
                style={{ "--index": index }}
                disabled={!shortcut.path}
                onClick={() => navigate(shortcut.path)}
              >
                {shortcut.icons.map((icon) => (
                  <img
                    key={icon.image}
                    src={icon.image}
                    alt=""
                    className={icon.className}
                  />
                ))}
                <img src={cardWaveBackImg} alt="" className={styles.cardWaveBack} />
                <img src={cardWaveFrontImg} alt="" className={styles.cardWaveFront} />

                {shortcut.path ? (
                  <img src={cardArrowImg} alt="" className={styles.cardArrow} />
                ) : (
                  <span className={styles.badge}>준비 중</span>
                )}

                <span className={styles.shortcutText}>
                  {shortcut.title}
                  <br />
                  {shortcut.action}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.noticeSection}>
        <div className={styles.noticeContainer}>
          <div className={styles.noticeTitle}>
            <h2>
              <strong>새로운 공지</strong>를 확인하세요
            </h2>
            <p>정보바다의 새로운 소식과 주요 안내사항을 한눈에 확인하세요</p>
          </div>

          <div className={styles.slider}>
            <button
              type="button"
              className={styles.sliderButton}
              onClick={handlePreviousNotice}
            >
              <img src={arrowImg} alt="이전 공지" className={styles.previousArrow} />
            </button>

            <div
              key={noticePage}
              className={`${styles.noticeList} ${slideClass ?? ""}`}
            >
              {visibleNotices.map((notice) => (
                <article key={notice.id} className={styles.noticeCard}>
                  <div className={styles.noticeIcon}>
                    <img src={notice.icon} alt="" />
                  </div>
                  <div className={styles.noticeText}>
                    <h3>{notice.title}</h3>
                    <p>{notice.description}</p>
                    {notice.email && <span>{notice.email}</span>}
                  </div>
                </article>
              ))}
            </div>

            <button
              type="button"
              className={styles.sliderButton}
              onClick={handleNextNotice}
            >
              <img src={arrowImg} alt="다음 공지" />
            </button>
          </div>

          <div className={styles.pagination}>
            {Array.from({ length: totalNoticePages }).map((_, index) => (
              <button
                type="button"
                key={index}
                className={
                  noticePage === index
                    ? `${styles.dot} ${styles.activeDot}`
                    : styles.dot
                }
                onClick={() => handleSelectNotice(index)}
              />
            ))}
          </div>
        </div>
      </section>

      <SiteNotice />
    </div>
  );
}

export default Main;
