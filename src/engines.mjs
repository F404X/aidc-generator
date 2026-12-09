/** Load browser encoders from a primary CDN, with alternate providers as fallback.
 * No barcode payload is sent to these hosts: only the library scripts are downloaded.
 */
const dependencies = {
  bwip: {
    ready: () => typeof window.bwipjs?.toSVG === 'function',
    urls: [
      'https://cdnjs.cloudflare.com/ajax/libs/bwip-js/4.11.4/bwip-js-min.js',
      'https://cdn.jsdelivr.net/npm/bwip-js@4.11.4/dist/bwip-js-min.js',
      'https://unpkg.com/bwip-js@4.11.4/dist/bwip-js-min.js',
    ],
    label: 'barcodes',
    integrity: 'sha384-e1VuyRoRLeveqki66un7qGArmRgF0MWKljJjRgwfnTp54glS4QO3T0piWBbSFyfO',
  },
  qr: {
    ready: () => typeof window.QRCodeStyling === 'function',
    urls: [
      'https://cdn.jsdelivr.net/npm/qr-code-styling@1.9.2/lib/qr-code-styling.js',
      'https://unpkg.com/qr-code-styling@1.9.2/lib/qr-code-styling.js',
    ],
    label: 'custom QR Codes',
    integrity: 'sha384-P7sw4KeI1SDhOs6wYFsBysIIHFqMTgG4y9vunEfL8ZuV0WhnHsh9MRu9Rso17MtY',
  },
  zip: {
    ready: () => typeof window.JSZip === 'function',
    urls: [
      'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',
      'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',
    ],
    label: 'ZIP files',
    integrity: 'sha384-+mbV2IY1Zk/X1p/nWllGySJSUN8uMs+gUAN10Or95UBH0fpj6GfKgPmgC5EXieXG',
  },
};
const pending = new Map();

function injectScript(url, ready, integrity) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = url;
    script.async = true;
    // Same bytes on every CDN, so one hash covers the fallbacks; a tampered file will not run.
    script.integrity = integrity;
    script.crossOrigin = 'anonymous';
    script.referrerPolicy = 'no-referrer';
    let finished = false;
    const finish = (error) => {
      if (finished) return;
      finished = true;
      clearTimeout(timeout);
      script.onload = null;
      script.onerror = null;
      if (error) { script.remove(); reject(error); }
      else resolve();
    };
    const timeout = setTimeout(() => finish(new Error('Connection timed out')), 6500);
    script.onload = () => finish(ready() ? null : new Error('Unexpected encoder API'));
    script.onerror = () => finish(new Error('Network error'));
    document.head.appendChild(script);
  });
}

export function ensureEngine(name) {
  const dependency = dependencies[name];
  if (!dependency) return Promise.reject(new Error('Unknown encoder.'));
  if (dependency.ready()) return Promise.resolve();
  if (pending.has(name)) return pending.get(name);
  const request = (async () => {
    for (const url of dependency.urls) {
      try {
        await injectScript(url, dependency.ready, dependency.integrity);
        if (dependency.ready()) return;
      } catch { /* Try another trusted CDN. */ }
    }
    throw new Error(`Could not load the ${dependency.label} engine. Check the connection and any script blockers.`);
  })();
  pending.set(name, request);
  request.catch(() => pending.delete(name));
  return request;
}

export function warmupEngines() {
  // No unhandled rejection on startup; the selected encoder reports any failure.
  void ensureEngine('bwip').catch(() => {});
  void ensureEngine('qr').catch(() => {});
}
