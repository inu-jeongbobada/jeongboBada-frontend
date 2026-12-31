import { useState } from "react";

import styles from "./HeaderWave.module.css";

// 흐르는 시간 (CSS와 같은 값)
const BACK_DURATION = 8;
const MIDDLE_DURATION = 4;
const FRONT_DURATION = 6;

// 페이지가 열린 뒤 지난 시간만큼 애니메이션을 앞당겨 시작
// → 물결이 새로 그려져도(후기 더 보기 창) 처음 위치로 튀지 않고 같은 위치에서 이어짐
function syncedDelay(duration) {
  return `${-((performance.now() / 1000) % duration)}s`;
}

// 같은 물결이 두 번 이어진 모양 (절반만큼 옮기면 처음과 똑같아져서 끊김 없이 반복됨)
const BACK_PATH =
  "M0 0 V20 C360 44 1080 -4 1440 20 C1800 44 2520 -4 2880 20 V0 Z";
const MIDDLE_PATH =
  "M0 0 V38 C360 2 1080 74 1440 38 C1800 2 2520 74 2880 38 V0 Z";
const FRONT_PATH =
  "M0 0 V49 C360 93 1080 5 1440 49 C1800 93 2520 5 2880 49 V0 Z";

// 헤더 바로 아래에 붙는 움직이는 물결 띠 (색은 피그마 메인 페이지 기준)
export default function HeaderWave() {
  const [delays] = useState(() => ({
    back: syncedDelay(BACK_DURATION),
    middle: syncedDelay(MIDDLE_DURATION),
    front: syncedDelay(FRONT_DURATION),
  }));

  return (
    <div className={styles.wave} aria-hidden="true">
      <svg
        className={styles.backLayer}
        style={{ animationDelay: delays.back }}
        viewBox="0 0 2880 64"
        preserveAspectRatio="none"
      >
        <path d={BACK_PATH} fill="#d9d9d9" />
      </svg>
      <svg
        className={styles.middleLayer}
        style={{ animationDelay: delays.middle }}
        viewBox="0 0 2880 64"
        preserveAspectRatio="none"
      >
        <path d={MIDDLE_PATH} fill="#ffffff" fillOpacity="0.54" />
      </svg>
      <svg
        className={styles.frontLayer}
        style={{ animationDelay: delays.front }}
        viewBox="0 0 2880 64"
        preserveAspectRatio="none"
      >
        <path d={FRONT_PATH} fill="#c8d2ff" fillOpacity="0.7" />
      </svg>
    </div>
  );
}
