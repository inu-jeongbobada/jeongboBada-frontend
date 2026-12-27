// 요청 실패를 콘솔에 남길 때 사용
// Axios error 객체에는 비밀번호·토큰이 담긴 요청 내용(config)이 있으므로
// 객체를 그대로 출력하지 않고 상태 코드와 오류 코드(없으면 메시지)만 출력함
export default function logError(label, error) {
  const status = error?.response?.status ?? error?.status;
  const detail =
    error?.response?.data?.code ?? error?.code ?? error?.message;

  console.error(label, ...[status, detail].filter((value) => value != null));
}
