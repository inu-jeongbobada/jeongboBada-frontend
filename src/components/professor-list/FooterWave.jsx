// 시안에서 잰 하단 물결 곡선 (viewBox 1440 x 165 기준)
const BACK_WAVE =
  "M0 2 C150 24 330 42 500 42 C760 42 950 4 1200 4 C1300 4 1380 7 1440 12 V165 H0 Z";
const FRONT_WAVE =
  "M0 56 C180 40 360 30 540 30 C760 30 950 52 1170 52 C1290 52 1370 42 1440 25 V165 H0 Z";

// 페이지 맨 아래 물결 (크기는 className으로 정하고, frontOpacity는 앞 물결의 진하기)
export default function FooterWave({ className, frontOpacity = 0.7 }) {
  return (
    <svg
      className={className}
      viewBox="0 0 1440 165"
      preserveAspectRatio="none"
      fill="#c8d2ff"
      fillOpacity="0.7"
      aria-hidden="true"
    >
      {/* 반투명이라 두 물결이 겹친 곳은 더 진하게 보임 */}
      <path d={BACK_WAVE} />
      <path d={FRONT_WAVE} fillOpacity={frontOpacity} />
    </svg>
  );
}
