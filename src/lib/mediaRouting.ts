/**
 * Route formats that browsers/WebView commonly cannot play directly to the
 * Android native ExoPlayer integration. This does not alter stream URLs or
 * credentials; the provider remains responsible for authorization.
 */
export function isMpegTsStream(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.pathname.toLowerCase().endsWith('.ts')
      || parsed.searchParams.get('extension')?.toLowerCase() === 'ts';
  } catch {
    return /(?:[?&]extension=ts(?:&|$)|\.ts(?:[?#]|$))/i.test(url);
  }
}

export function shouldUseNativeAndroidPlayer(url: string, platform: string): boolean {
  return platform === 'android' && (isMpegTsStream(url) || /^http:\/\//i.test(url));
}
