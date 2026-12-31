import logoImg from "../../assets/logo.png";
import styles from "./SiteNotice.module.css";

// 메인·소개 페이지 맨 아래의 안내 문구
export default function SiteNotice() {
  return (
    <footer className={styles.footer}>
      <img src={logoImg} alt="" className={styles.logo} />
      <p>
        본 사이트는 인천대학교 학생들이 제작한 비공식 학과 정보 서비스입니다
        <br />
        사이트에 제공되는 학사·행정 정보는 학교 및 학과 공식 채널과 동일합니다
      </p>
    </footer>
  );
}
