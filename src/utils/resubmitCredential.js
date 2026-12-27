// 서류 재제출 API의 본인 확인용 비밀번호를 로그인 → 재제출 페이지로 전달
// 브라우저 저장소나 history에 남지 않도록 메모리에만 보관 (새로고침 시 사라짐)
let password = "";

export const setResubmitPassword = (value) => {
  password = value;
};

export const getResubmitPassword = () => password;

export const clearResubmitPassword = () => {
  password = "";
};
