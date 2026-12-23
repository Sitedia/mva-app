/**
 * The settings of the site, read from the environment (section 10 of the frontend specification). The site doesn't
 * start when a required setting is missing or blank: `instrumentation.ts` reads them once at startup.
 */
import { z } from 'zod';

/** The `SITE_URL` of production: every other site is DEV or the workstation (SEO-01, PWA-01). */
export const PRODUCTION_URL = 'https://ma-voiture-amenagee.fr';

const administratorEmailsSchema = z.array(z.email()).min(1);

const settingsSchema = z.object({
  SITE_URL: z.url({ protocol: /^https?$/ }),
  SITE_FUNCTION_URL: z.url({ protocol: /^https?$/ }),
  MEDIA_BUCKET: z.string().trim().min(1),
  // ANA-06: one or more addresses, separated by commas.
  ADMINISTRATOR_EMAILS: z.string().transform(splitAddresses).pipe(administratorEmailsSchema),
});

function splitAddresses(value: string): string[] {
  const addresses = value.split(',').map(address => address.trim().toLowerCase());
  return addresses.filter(address => address.length > 0);
}

export type Settings = {
  siteUrl: string;
  siteFunctionUrl: string;
  mediaBucket: string;
  administratorEmails: string[];
};

export function readSettings(): Settings {
  const parsed = settingsSchema.safeParse(process.env);
  if (!parsed.success) {
    const names = parsed.error.issues.map(issue => issue.path.join('.')).join(', ');
    throw new Error(`Missing or invalid settings: ${names}.`);
  }
  return {
    siteUrl: parsed.data.SITE_URL.replace(/\/$/, ''),
    siteFunctionUrl: parsed.data.SITE_FUNCTION_URL.replace(/\/$/, ''),
    mediaBucket: parsed.data.MEDIA_BUCKET,
    administratorEmails: parsed.data.ADMINISTRATOR_EMAILS,
  };
}
