export const CODE_SECONDS = 5 * 60;
export const RESEND_SECONDS = 60;

export const getError = (error) => ({
  code: error.response?.data?.code,
  message: error.response?.data?.message,
  fields: error.response?.data?.errors ?? [],
  headers: error.response?.headers,
});
