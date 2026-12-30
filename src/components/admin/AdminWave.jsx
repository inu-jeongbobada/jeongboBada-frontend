import styles from "./AdminWave.module.css";

// 같은 물결이 두 번 이어진 모양 (절반만큼 옮기면 처음과 똑같아져서 끊김 없이 반복됨)
const BACK_PATH =
  "M0 22 C360 2 1080 42 1440 22 C1800 2 2520 42 2880 22 V120 H0 Z";
const FRONT_PATH =
  "M0 30 C360 50 1080 10 1440 30 C1800 50 2520 10 2880 30 V120 H0 Z";

// 관리자 화면 본문의 맨 아래에서 움직이는 물결
function AdminWave() {
  return (
    <div className={styles.wave} aria-hidden="true">
      <svg
        className={styles.back}
        viewBox="0 0 2880 120"
        preserveAspectRatio="none"
      >
        <path d={BACK_PATH} />
      </svg>
      <svg
        className={styles.front}
        viewBox="0 0 2880 120"
        preserveAspectRatio="none"
      >
        <path d={FRONT_PATH} />
      </svg>
    </div>
  );
}

export default AdminWave;
