// 시안에서 잰 배너 물결 곡선 (viewBox 1440 x 320 기준)
const BACK_WAVE =
  "M386 320 C470 262 600 213 745 215 C900 218 980 269 1115 269 C1250 269 1360 215 1440 172 V320 Z";
const FRONT_WAVE =
  "M504 320 C600 287 710 258 845 259 C1000 260 1080 297 1190 297 C1290 297 1380 275 1440 242 V320 Z";

// 파란 배너 위의 물결 (배너와 고정된 검색바가 같이 사용)
export default function BannerWave({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 1440 320"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d={BACK_WAVE} fill="#fff" fillOpacity="0.12" />
      <path d={FRONT_WAVE} fill="#fff" fillOpacity="0.22" />
    </svg>
  );
}
