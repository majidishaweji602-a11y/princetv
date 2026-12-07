/**
 * Route formats that browsers/WebView commonly cannot play directly to the
 * Android native ExoPlayer integration. Keep provider URLs and credentials
 * unchanged; authorization remains the provider's responsibility.
 */
export function isMpegTsStream(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.pathname.toLowerCase().endsWith('.ts')
      || parsed.searchParams.get('extension')?.toLowerCase() === 'ts';
  } catch {
    return /(?:[?&]extension=ts(?:&|$)|\\.ts(?:[?#]|$))/i.test(url);
  }
}

export function isHlsStream(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.pathname.toLowerCase().endsWith('.m3u8')
      || /m3u8/i.test(parsed.search);
  } catch {
    return /\\.m3u8(?:[?#]|$)/i.test(url);
  }
}

export function shouldUseNativeAndroidPlayer(url: string, platform: string): boolean {
  // ExoPlayer handles HLS over both HTTP and HTTPS, as well as MPEG-TS
  // endpoints. Route HTTPS HLS natively too instead of relying on WebView/HLS.js.
  return platform === 'android'
    && (isMpegTsStream(url) || isHlsStream(url) || /^http:\/\//i.test(url));
}
