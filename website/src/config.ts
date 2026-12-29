/**
 * Site-wide facts that will change at launch. Everything else on the site is derived from the
 * repo's audited sources (docs/PRIVACY_POLICY.md, src/theme/tokens.ts, docs/screenshots).
 */
export const site = {
  name: 'Simple Prayer',
  tagline: 'five a day · never missed',
  domain: 'simpleprayer.app',
  /** The person who makes the app. Majani Plus LLC owns it; he takes the credit (owner, 2026-11-09). */
  author: { name: 'Ronny Majani', url: 'https://ronnymajani.com' },
  /** The general inbox: support, press and anything that is not about privacy. */
  email: 'hello@simpleprayer.app',
  /** Privacy questions only. The privacy policy names it, and so do the store listings. */
  privacyEmail: 'privacy@simpleprayer.app',
  /**
   * The public feedback board (docs/DECISIONS.md D87). Linked to, never embedded: the rules in
   * docs/WEBSITE.md forbid third-party embeds and forms, and the deployed CSP enforces it.
   */
  feedbackUrl: 'https://feedback.simpleprayer.app/' as string | null,
  /** The app's source code: MIT, © Majani Plus LLC. */
  sourceUrl: 'https://github.com/majani-plus/simple-prayer-app',
  /** The buddy relay's source code. */
  relayUrl: 'https://github.com/majani-plus/simple-prayer-relay',
  /** The guide for people who want to help translate the app. */
  translatingUrl: 'https://github.com/majani-plus/simple-prayer-app/blob/main/docs/TRANSLATING.md',
  /**
   * Store URLs. Both listings are live. `null` is still honoured everywhere it is read — it
   * renders the dashed "coming soon" badge in StoreButtons.astro, and /install simply does not
   * redirect for that platform — so a store can be taken down by setting one field back to null.
   */
  /**
   * The Android app file (the version without Google), on GitHub Releases (Cloudflare Pages caps a
   * file at 25 MiB, so no APK lives in public/). `latest/download/<name>` always points at the
   * newest release's asset. No Google Play APK: Play's integrity protection stays on (owner, 2026-11-09).
   */
  apkFossUrl: 'https://github.com/majani-plus/simple-prayer-app/releases/latest/download/simple-prayer-foss.apk',
  releasesUrl: 'https://github.com/majani-plus/simple-prayer-app/releases',
  appStoreUrl: 'https://apps.apple.com/us/app/simple-prayer-times-qibla/id6803004652' as string | null,
  playStoreUrl: 'https://play.google.com/store/apps/details?id=app.simpleprayer' as string | null,
  /** The Manuscript watch face: its own Play listing (D129). It needs the app on phone and watch. */
  /**
   * Whether the app people can download from the stores has Ramadan mode (D220). While `false`,
   * nothing on the site says that the app does anything special in Ramadan; the /ramadan
   * timetable is the site's own and is true either way. Turn it on in the same hour as the
   * production release, never before (D225).
   */
  ramadanInStores: false as boolean,
  faceStoreUrl: 'https://play.google.com/store/apps/details?id=app.simpleprayer.face',
} as const;
