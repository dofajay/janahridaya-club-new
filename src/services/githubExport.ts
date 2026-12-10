export function isAiStudioPreview(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;

  // 1. Standalone exported HTML (downloaded/copied index.html for GitHub Pages / local APK)
  if (document.documentElement.dataset.standaloneExport === '1') return false;

  // 2. Native Android/iOS WebView & APK bridge globals
  const nav = navigator as Navigator & { standalone?: boolean };
  const win = window as Window & {
    Capacitor?: unknown;
    cordova?: unknown;
    AndroidInterface?: unknown;
    ReactNativeWebView?: unknown;
    flutter_inappwebview?: unknown;
    median?: unknown;
    gonative?: unknown;
    AppCreator?: unknown;
    __IS_APK__?: boolean;
  };
  if (
    win.Capacitor ||
    win.cordova ||
    win.AndroidInterface ||
    win.ReactNativeWebView ||
    win.flutter_inappwebview ||
    win.median ||
    win.gonative ||
    win.AppCreator ||
    win.__IS_APK__
  ) {
    return false;
  }

  // 3. Local / native APK URL schemes
  const proto = window.location.protocol;
  if (
    proto === 'file:' ||
    proto === 'capacitor:' ||
    proto === 'ionic:' ||
    proto === 'app:' ||
    proto === 'asset:'
  ) {
    return false;
  }

  // 4. GitHub Pages, Shared App URL (ais-pre-), or explicit APK/standalone query flag
  const host = window.location.hostname || '';
  if (host.endsWith('.github.io') || host.includes('ais-pre-')) return false;

  const params = new URLSearchParams(window.location.search);
  if (params.get('apk') === '1' || params.get('standalone') === '1') return false;

  // 5. Android Trusted Web Activity / Play Store APK referrer
  const ref = document.referrer || '';
  if (ref.startsWith('android-app://')) return false;

  const ua = navigator.userAgent || '';
  // Known APK wrapper User-Agents
  if (/website2apk|webintoapp|appcreator|appsgeyser|sketchware|kodular/i.test(ua)) {
    return false;
  }

  // 6. Check AI Studio Preview iframe BEFORE standalone/WebView mobile checks
  // (AI Studio opened as a PWA shortcut or inside mobile Google App still renders Preview in an iframe)
  const isInIframe = (() => {
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  })();

  const previewDomainMatch =
    host.includes('ais-dev-') ||
    host.endsWith('.run.app') ||
    host.includes('usercontent.goog') ||
    host.includes('googleusercontent.com') ||
    host.includes('aistudio') ||
    host === 'localhost' ||
    host === '127.0.0.1';

  if (isInIframe && previewDomainMatch) {
    return true;
  }

  // 7. Outside an iframe (top-level window):
  // Never show in Android WebView or standalone PWA/APK shells
  if (/;\s*wv\)|\bWebView\b/i.test(ua)) return false;
  if (
    nav.standalone === true ||
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
    window.matchMedia?.('(display-mode: fullscreen)')?.matches ||
    window.matchMedia?.('(display-mode: minimal-ui)')?.matches
  ) {
    return false;
  }

  // Allow top-level Development URL (ais-dev-...), aistudio, or localhost in a normal browser
  return (
    host.includes('ais-dev-') ||
    host.includes('aistudio') ||
    ((host === 'localhost' || host === '127.0.0.1') && proto.startsWith('http'))
  );
}

async function fetchGithubIndexHtmlString(): Promise<string> {
  const res = await fetch(`/github-index.html?t=${Date.now()}`, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const html = await res.text();
  if (!html.includes('id="root"')) {
    throw new Error('Invalid standalone index.html response');
  }
  return html;
}

export async function downloadGithubIndexHtml(): Promise<{ sizeKb: number }> {
  const html = await fetchGithubIndexHtmlString();

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'index.html';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  return { sizeKb: Math.round(blob.size / 1024) };
}

export async function copyGithubIndexHtml(): Promise<{
  sizeKb: number;
  copied: boolean;
  html: string;
}> {
  const html = await fetchGithubIndexHtmlString();
  const sizeKb = Math.round(new Blob([html]).size / 1024);

  let copied = false;
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(html);
      copied = true;
    }
  } catch {
    copied = false;
  }

  if (!copied) {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = html;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      textarea.setSelectionRange(0, html.length);
      copied = document.execCommand('copy');
      textarea.remove();
    } catch {
      copied = false;
    }
  }

  return { sizeKb, copied, html };
}
