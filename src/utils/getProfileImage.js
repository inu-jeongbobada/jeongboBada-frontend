const PROFILE_IMAGE_COUNT = 30; // public/profile/logo_01.png ~ logo_30.png

// 학번으로 프로필 이미지 주소를 정함 (같은 계정은 항상 같은 이미지). 학번이 없거나 숫자가 아니면 null
export default function getProfileImage(studentId) {
  if (!/^\d+$/.test(studentId ?? "")) return null;

  const number = (Number(studentId) % PROFILE_IMAGE_COUNT) + 1;
  return `/profile/logo_${String(number).padStart(2, "0")}.png`;
}
