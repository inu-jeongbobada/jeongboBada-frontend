// 피그마의 완료 체크 아이콘 (lucide 아이콘보다 안쪽 체크가 큼)
export default function CheckCircleIcon({ size = 40 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12.4l2.7 2.8 5.4-5.7" />
    </svg>
  );
}
