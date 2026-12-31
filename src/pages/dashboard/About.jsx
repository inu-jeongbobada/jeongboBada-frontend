import Footer from "../../components/Footer";
import Header from "../../components/Header";
import SiteNotice from "../../components/common/SiteNotice";
import styles from "./About.module.css";
import courseImg from "../../assets/about/feature-course.svg";
import moreImg from "../../assets/about/feature-more.svg";
import professorImg from "../../assets/about/feature-professor.svg";
import waveBackImg from "../../assets/about/feature-wave-back.svg";
import waveFrontImg from "../../assets/about/feature-wave-front.svg";

const FEATURES = [
  {
    title: "교수님 정보",
    items: [
      "담당 과목 · 연구 분야 · 연구실 정보 제공",
      "수강 후기와 선배들의 의견을 통한 교수 정보 공유",
    ],
    image: professorImg,
    imageClass: styles.professorImage,
  },
  {
    title: "전공 수업 정보",
    items: [
      "과목별 수강 후기 및 학습 자료 제공",
      "학점별 필터링으로 맞춤형 정보 탐색",
      "학과 구성원 기반의 신뢰도 높은 수업 정보 제공",
    ],
    image: courseImg,
    imageClass: styles.courseImage,
  },
  {
    title: "앞으로 추가 기능",
    items: [
      "학과 커뮤니티 · 공지사항",
      "학사 일정 · 졸업 요건",
      "취업 현황 · 합격 수기",
      "알림 · 즐겨찾기 등 개인화 기능",
    ],
    image: moreImg,
    imageClass: styles.moreImage,
  },
];

const TEAMS = [
  { name: "Front-end", members: ["조서윤", "이서진"] },
  { name: "Back-end", members: ["박강혁", "유기현", "홍현택"] },
  { name: "Design", members: ["강서연", "이하나"] },
];

function About() {
  return (
    <div className={styles.page}>
      <Header />
      <section className={styles.hero}>
        <div className={styles.heroOverlay}>
          <div className={styles.heroText}>
            <h1>
              학과 생활에 필요한 모든 정보,
              <br />
              한곳에서 더 쉽고 편리하게
            </h1>
            <p>
              선후배의 경험과 신뢰할 수 있는 정보를 바탕으로 학업부터 진로까지,
              학과 생활의 모든 순간을 함께합니다.
            </p>
          </div>
        </div>
      </section>

      <section className={styles.featureSection}>
        <h2 className={styles.sectionTitle}>주요 기능 및 범위</h2>

        <div className={styles.featureList}>
          {FEATURES.map((feature, index) => (
            <article key={feature.title} className={styles.featureItem}>
              <div className={styles.featureCard}>
                <h3>{feature.title}</h3>
                <ul>
                  {feature.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              {/* 물결 하나가 동그라미 3개에 이어지도록 순서를 CSS에 전달 */}
              <div className={styles.featureIcon} style={{ "--index": index }}>
                <img src={feature.image} alt="" className={feature.imageClass} />
                <img src={waveFrontImg} alt="" className={styles.waveFront} />
                <img src={waveBackImg} alt="" className={styles.waveBack} />
              </div>
            </article>
          ))}
        </div>

        <section className={styles.teamBox}>
          <h2 className={styles.teamBadge}>제작자</h2>
          <div className={styles.teamList}>
            {TEAMS.map((team) => (
              <div key={team.name} className={styles.teamItem}>
                <h3>{team.name}</h3>
                <ul>
                  {team.members.map((member) => (
                    <li key={member}>{member}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </section>

      <SiteNotice />
      <Footer />
    </div>
  );
}

export default About;
