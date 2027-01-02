/**
 * ADS-04, DEC-453: the script of Google AdSense, in the `<head>` of every page, as the account gives it: the review of
 * the site looks for it there, and the ads are then set from the AdSense account. A plain `<script>` in the `<head>` of
 * the layout, never `next/script`, which writes its tag in the `<body>`. Until the site is accepted and shows the
 * consent message certified by Google, `pauseAdRequests` keeps it from asking for an ad, so from setting a cookie.
 */
const SOURCE = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js';
const PAUSE = '(window.adsbygoogle=window.adsbygoogle||[]).pauseAdRequests=1';

export function AdsenseScript({ nonce }: { nonce: string | undefined }) {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
  if (!client) return null;
  return (
    <>
      {/* The browser hides the nonce of a script from the page, so the client never reads the one of the server. */}
      <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: PAUSE }} />
      <script
        async
        src={`${SOURCE}?client=${client}`}
        crossOrigin="anonymous"
        nonce={nonce}
        suppressHydrationWarning
      />
    </>
  );
}
