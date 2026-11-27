// Shared error-monitoring options for browser, Node.js, and edge runtimes.
export function sentryOptions(dsn: string) {
  return {
    dsn,
    tracesSampleRate: 0,
    beforeSendLog: () => null,
    beforeSendMetric: () => null,
    dataCollection: {
      userInfo: false,
      httpBodies: [],
      cookies: false,
      httpHeaders: false,
      urlQueryParams: false,
    },
  };
}
