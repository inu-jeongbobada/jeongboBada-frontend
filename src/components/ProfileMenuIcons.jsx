// 헤더 프로필 메뉴의 아이콘 (피그마 모양)
const line = {
  width: 18,
  height: 18,
  viewBox: "0 0 18 18",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.3,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

export function MyInfoIcon() {
  return (
    <svg {...line}>
      <circle cx="9" cy="5.6" r="3.3" />
      <path d="M2.5 15.8c0-2.6 2.9-4.3 6.5-4.3s6.5 1.7 6.5 4.3" />
    </svg>
  );
}

export function PasswordIcon() {
  return (
    <svg {...line}>
      <circle cx="9" cy="9" r="2.3" />
      <path d="M9 1.2v2.6M9 14.2v2.6M1.2 9h2.6M14.2 9h2.6M3.7 3.7l1.3 1.3M13 13l1.3 1.3M14.3 3.7L13 5M5 13l-1.3 1.3" />
    </svg>
  );
}

export function LogoutIcon() {
  return (
    <svg {...line}>
      <path d="M6.6 5.2L2.8 9l3.8 3.8M2.8 9h9.4" />
      <path d="M10.7 2.4h3.7a1.3 1.3 0 0 1 1.3 1.3v10.6a1.3 1.3 0 0 1-1.3 1.3h-3.7" />
    </svg>
  );
}
