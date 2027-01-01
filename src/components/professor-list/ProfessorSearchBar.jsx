import { useEffect, useRef, useState } from "react";
import { SearchIcon } from "../common/Icons";
import BannerWave from "./BannerWave";
import page from "../../pages/professor/ProfessorPage.module.css";
import styles from "./ProfessorSearchBar.module.css";

// 교수님 목록 검색바: 스크롤 시 헤더 아래에 고정되며 배너 아랫부분처럼 보임
export default function ProfessorSearchBar({ input, onInputChange, onSubmit }) {
  const barRef = useRef(null);
  const [isStuck, setIsStuck] = useState(false);

  // 배너가 고정된 검색바 뒤로 다 올라갔는지 확인
  // (그 전에는 바가 투명해서 뒤의 배너가 그대로 보임)
  useEffect(() => {
    const bar = barRef.current;
    const hero = bar.previousElementSibling;
    let frame = 0;

    const check = () => {
      frame = 0;
      setIsStuck(
        hero.getBoundingClientRect().bottom <= bar.getBoundingClientRect().bottom + 0.5,
      );
    };
    // 프레임당 한 번만 확인
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };

    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={barRef} className={`${styles.searchBar} ${isStuck ? styles.stuck : ""}`}>
      <div className={styles.waveBox}>
        <BannerWave className={styles.wave} />
      </div>
      <div className={`${page.container} ${styles.inner}`}>
        <form className={styles.search} role="search" onSubmit={onSubmit}>
          <input
            type="text"
            className={styles.searchInput}
            aria-label="교수님 이름 검색"
            autoComplete="off"
            value={input}
            onChange={onInputChange}
          />
          <button type="submit" className={styles.searchButton} aria-label="검색">
            <SearchIcon />
          </button>
        </form>
      </div>
    </div>
  );
}
