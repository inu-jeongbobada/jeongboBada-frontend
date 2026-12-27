import { useState } from "react";

import styles from "./HeaderWave.module.css";

// 흐르는 시간 (CSS와 같은 값)
const LIGHT_DURATION = 4;
const BAND_DURATION = 6;

// 페이지가 열린 뒤 지난 시간만큼 애니메이션을 앞당겨 시작
// → 물결이 새로 그려져도(후기 더 보기 창) 처음 위치로 튀지 않고 같은 위치에서 이어짐
function syncedDelay(duration) {
  return `${-((performance.now() / 1000) % duration)}s`;
}

// 같은 물결이 두 번 이어진 모양 (절반만큼 옮기면 처음과 똑같아져서 끊김 없이 반복됨)
const BAND_PATH =
  "M0 0 V34 C360 18 1080 50 1440 34 C1800 18 2520 50 2880 34 V0 Z";
// 옅은 물결은 위쪽을 회색 띠 밑까지 채워서 두 겹 사이에 틈이 안 생기게 함
const LIGHT_PATH =
  "M0 0 H2880 V50 C2520 62 1800 38 1440 50 C1080 62 360 38 0 50 Z";

// 헤더 바로 아래에 붙는 움직이는 물결 띠 
export default function HeaderWave() {
  const [delays] = useState(() => ({
    light: syncedDelay(LIGHT_DURATION),
    band: syncedDelay(BAND_DURATION),
  }));

  return (
    <div className={styles.wave} aria-hidden="true">
      {/* 아래쪽 옅은 물결 */}
      <svg
        className={styles.lightLayer}
        style={{ animationDelay: delays.light }}
        viewBox="0 0 2880 60"
        preserveAspectRatio="none"
      >
        <path d={LIGHT_PATH} fill="#f0f0f0" />
      </svg>
      {/* 회색 띠 */}
      <svg
        className={styles.bandLayer}
        style={{ animationDelay: delays.band }}
        viewBox="0 0 2880 60"
        preserveAspectRatio="none"
      >
        <path d={BAND_PATH} fill="#e3e3e3" />
      </svg>
    </div>
  );
}
