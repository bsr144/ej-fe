// Mirrors the message extraction the old master/user/branch thunks did: surface
// the backend's errors[0].message to the caller's catch (the shared http
// interceptor already handles the 1009 -> logout side effect).
export const extractErrorMessage = (error: any): string => {
  if (error?.response) {
    if (error.response.data?.errors) {
      return error.response.data.errors[0].message;
    }
    return 'Internal Server Error';
  }
  return error?.message ?? 'Internal Server Error';
};
