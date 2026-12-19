// The backend returns `detail` as a plain string for business errors and as an ARRAY of
// strings for validation failures. If there is no JSON body at all (proxy/backend down),
// show the HTTP status / network problem instead of a generic message.
export function getErrorMessage(err: any, fallback = 'Something went wrong'): string {
  const detail = err?.response?.data?.detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) return detail.join(', ');
  const status = err?.response?.status;
  if (status) return `${fallback} (server error ${status} - is the backend running?)`;
  if (err?.code === 'ERR_NETWORK') return `${fallback} (cannot reach the server)`;
  return fallback;
}
