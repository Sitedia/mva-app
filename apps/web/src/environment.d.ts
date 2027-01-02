/**
 * The public settings that Next.js inlines in the browser code (section 10 of the frontend specification). They are
 * read as `process.env.NEXT_PUBLIC_…`, the only form that Next.js replaces.
 */
declare namespace NodeJS {
  interface ProcessEnv {
    readonly NEXT_PUBLIC_FIREBASE_CONFIG?: string;
    readonly NEXT_PUBLIC_POSTHOG_KEY?: string;
    readonly NEXT_PUBLIC_GA_MEASUREMENT_ID?: string;
    readonly NEXT_PUBLIC_ADSENSE_CLIENT?: string;
    readonly NEXT_PUBLIC_GOOGLE_CLIENT_ID?: string;
  }
}
