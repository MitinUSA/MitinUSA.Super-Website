// Counts what a page loads, from the browser's own reports (a CDP session with Network enabled).

/** Not over the wire. */
const LOCAL = /^(?:data|blob):/;

export function networkLog(session) {
  /** Every request, by its id: its type, its bytes with headers, whether it has ended, and whether it failed. */
  const requests = new Map();
  let last = Date.now();
  const on = (event, change) => session.on(`Network.${event}`, details => {
    const request = requests.get(details.requestId);
    if (!request) return;
    last = Date.now();
    change(request, details);
  });

  session.on('Network.requestWillBeSent', ({ requestId, type, request: { url } }) => {
    if (LOCAL.test(url)) return;
    last = Date.now();
    requests.set(requestId, { url, type, bytes: 0, ended: false, failed: false });
  });
  // What has come so far, which is all there is of a request the page breaks off. The end gives the true sum.
  on('dataReceived', (request, { encodedDataLength }) => { request.bytes += encodedDataLength; });
  on('loadingFinished', (request, { encodedDataLength }) => { request.bytes = encodedDataLength; request.ended = true; });
  on('loadingFailed', request => { request.ended = true; request.failed = true; });

  return {
    requests,
    /** Resolves when every request has ended and none has come for `idle` ms. Rejects after `limit` ms. */
    async quiet({ idle = 1500, limit = 60_000 } = {}) {
      const end = Date.now() + limit;
      for (;;) {
        const open = [...requests.values()].filter(({ ended }) => !ended);
        if (!open.length && Date.now() - last >= idle) return;
        if (Date.now() >= end) throw new Error(`Still loading after ${limit / 1000} s: ${open.map(({ url }) => url).join(', ') || 'new requests keep coming'}`);
        await new Promise(resolve => setTimeout(resolve, Math.min(50, idle)));
      }
    },
  };
}
