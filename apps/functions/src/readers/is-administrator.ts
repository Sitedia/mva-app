/**
 * Says whether an address, verified by its caller, is one of the administrators (INSPECT-01, ANA-06).
 */
import { administratorEmails } from '../secrets.js';

export function isAdministrator(email: string): boolean {
  const addresses = administratorEmails.value().split(',');
  return addresses.some(address => address.trim().toLowerCase() === email.toLowerCase());
}
