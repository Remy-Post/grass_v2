import type { SiteSettings } from '@lawnguy/brand';
import { mailtoHref, smsHref } from '@lawnguy/brand/helpers';

/** The form has its own page. The home page carries it too, as #quote. */
export const QUOTE_REQUEST_HREF = '/contact#quote';

type Contact = Pick<SiteSettings, 'phoneHref' | 'emailHref'>;

export function hasPublicPhoneNumber({ phoneHref }: Pick<Contact, 'phoneHref'>): boolean {
  return /\d/.test(phoneHref);
}

/** Opens a text to Remy with the first words filled in, or an email when no public phone number is set. */
export function getTextHref(
  contact: Contact,
  message = 'Hi Remy, I would like a quote for my lawn. My address is ',
): string {
  if (hasPublicPhoneNumber(contact)) return smsHref(contact.phoneHref, message);
  return mailtoHref(contact.emailHref.replace(/^mailto:/, ''), 'Lawn care quote request', message);
}

/** Swaps the message inside a link made by getTextHref, for example to add what a visitor typed. */
export function withMessage(textHref: string, message: string): string {
  return textHref.replace(/body=[^&]*/, () => `body=${encodeURIComponent(message)}`);
}
