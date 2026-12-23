/**
 * DEC-195: Zod compiles nothing at run time. Without `jitless`, Zod 4 probes `Function('')` on its first parse to know
 * whether it may compile its schemas; the CSP of the site (no 'unsafe-eval') blocks it, and Chrome logs the blocked
 * evaluation in the panel « Issues » (Lighthouse, Best Practices), although the probe is caught. Imported first by the
 * index, so that it runs before any schema of the contract is parsed, in the browser and in the functions.
 */
import { z } from 'zod';

z.config({ jitless: true });
