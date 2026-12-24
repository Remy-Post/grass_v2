import type { SiteSettings } from '@lawnguy/brand';
import type { Messages } from '@/messages';
import { mailtoHref, smsHref } from '@lawnguy/brand/helpers';

type Contact = Pick<SiteSettings, 'phoneHref' | 'emailHref'>;

export function hasPublicPhoneNumber({ phoneHref }: Pick<Contact, 'phoneHref'>): boolean {
  return /\d/.test(phoneHref);
}

/** Opens a text to Remy with the first words filled in, or an email when no public phone number is set. */
export function getTextHref(
  contact: Contact,
  t: Pick<Messages, 'textMessage' | 'emailSubject'>,
): string {
  if (hasPublicPhoneNumber(contact)) return smsHref(contact.phoneHref, t.textMessage);
  return mailtoHref(contact.emailHref.replace(/^mailto:/, ''), t.emailSubject, t.textMessage);
}

/** Swaps the message inside a link made by getTextHref, for example to add what a visitor typed. */
export function withMessage(textHref: string, message: string): string {
  return textHref.replace(/body=[^&]*/, () => `body=${encodeURIComponent(message)}`);
}
