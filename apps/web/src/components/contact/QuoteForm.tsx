'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import { normalizeLeadAddress } from '@lawnguy/brand/helpers';
import { Button, LinkButton } from '@/components/shared/Button';
import type { Language } from '@lawnguy/brand';
import { postLead } from '@/lib/api';
import { withMessage } from '@/lib/contact-href';
import { fill } from '@/lib/i18n';
import type { Choice } from '@/lib/site-content';
import type { Messages } from '@/messages';
import { AddressAutocompleteInput } from './AddressAutocompleteInput';

type Status =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'sent'; name: string }
  | { kind: 'failed'; message: string; fields?: Record<string, string[]> };

type Props = {
  services: Choice[];
  lawnSizes: Choice[];
  buttonLabel: string;
  helperText: string;
  /** Winter visitors are asked about spring first */
  spring: boolean;
  /** Link that opens a text or email to Remy. The visitor's answers are added when the form cannot send. */
  textHref: string;
  lang: Language;
  text: Messages['form'];
};

/** What Remy reads, whatever language the visitor picked it in */
const SPRING_LIST = 'Mowing, starting in spring';
const UNSURE = 'Not sure yet';
const CADENCES = ['Every week', 'Every two weeks', 'Just once', UNSURE];

const INPUT =
  'w-full rounded-md border border-line bg-bg px-3 py-2.5 text-base text-ink aria-invalid:border-danger focus:border-brand focus:outline-3 focus:outline-brand/40';

/** The form is long, so the thank-you can appear above the screen. Moving focus brings it into view and reads it out. */
const focusOnArrival = (panel: HTMLElement | null) => panel?.focus();

export function QuoteForm({
  services,
  lawnSizes,
  buttonLabel,
  helperText,
  spring,
  textHref,
  lang,
  text: t,
}: Props) {
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [address, setAddress] = useState('');
  const [fallbackHref, setFallbackHref] = useState(textHref);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const answer = (name: string) => String(data.get(name) ?? '').trim();
    /** The words the visitor picked, for a text they send themselves */
    const picked = (name: string) =>
      answer(name) && (form.elements.namedItem(name) as HTMLSelectElement).selectedOptions[0]?.text;
    const inTheirWords = [picked('serviceNeed'), picked('cadence'), answer('notes')];
    const input = {
      name: answer('name'),
      contact: answer('contact'),
      address: normalizeLeadAddress(answer('address')),
      serviceNeed: answer('serviceNeed') || undefined,
      cadence: answer('cadence') || undefined,
      yardState: answer('yardState') || undefined,
      notes: answer('notes') || undefined,
      website: answer('website'),
      language: lang,
    };

    setStatus({ kind: 'sending' });
    const result = await postLead(input);
    if (result.ok) {
      setStatus({ kind: 'sent', name: input.name.split(' ')[0]! });
      return;
    }
    const { name, address: place } = input;
    const details = inTheirWords.filter(Boolean).join('. ');
    setFallbackHref(
      withMessage(textHref, fill(t.textMessage, { name, address: place, details }).trim()),
    );
    setStatus({
      kind: 'failed',
      fields: result.error.issues?.fieldErrors,
      message: result.status === 400 ? t.missing : result.status === 429 ? t.tooMany : t.failed,
    });
  }

  if (status.kind === 'sent') {
    return (
      <div
        ref={focusOnArrival}
        tabIndex={-1}
        className="appear rounded-xl bg-surface p-6 text-ink outline-none sm:p-10"
      >
        <h3 className="display text-3xl">{fill(t.thanks, { name: status.name })}</h3>
        <p className="mt-4 text-lg text-ink-soft">{t.thanksBody}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <LinkButton href={textHref}>{t.textPhotos}</LinkButton>
          <Button variant="secondary" onClick={() => setStatus({ kind: 'idle' })}>
            {t.again}
          </Button>
        </div>
      </div>
    );
  }

  // The API answers in English, so the form says it in the visitor's language.
  const messageFor = (name: string) => t.errors[name as keyof typeof t.errors] ?? t.errors.other;
  const fields = status.kind === 'failed' ? Object.entries(status.fields ?? {}) : [];
  const errors = Object.fromEntries(
    fields.filter(([, found]) => found.length).map(([name]) => [name, messageFor(name)]),
  );
  const invalid = (name: string) =>
    errors[name] ? { 'aria-invalid': true, 'aria-describedby': `${name}-error` } : {};

  return (
    <form
      onSubmit={onSubmit}
      className="grid gap-5 rounded-xl bg-surface p-5 text-ink sm:grid-cols-2 sm:p-8"
    >
      <Field label={t.name} name="name" errors={errors}>
        <input
          id="name"
          name="name"
          autoComplete="name"
          required
          maxLength={120}
          className={INPUT}
          {...invalid('name')}
        />
      </Field>
      <Field label={t.contact} name="contact" errors={errors}>
        <input
          id="contact"
          name="contact"
          autoComplete="tel"
          required
          maxLength={200}
          className={INPUT}
          {...invalid('contact')}
        />
      </Field>
      <Field label={t.address} name="address" errors={errors} wide>
        <AddressAutocompleteInput
          id="address"
          name="address"
          value={address}
          onChange={setAddress}
          required
          maxLength={300}
          help={t.addressHelp}
          className={INPUT}
        />
      </Field>
      <Field label={t.service} name="serviceNeed">
        <select
          id="serviceNeed"
          name="serviceNeed"
          className={INPUT}
          defaultValue={spring ? SPRING_LIST : ''}
        >
          {spring ? (
            <option value={SPRING_LIST}>{t.springList}</option>
          ) : (
            <option value="">{t.choose}</option>
          )}
          {services.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
          <option value={UNSURE}>{t.unsure}</option>
        </select>
      </Field>
      <Field label={t.cadence} name="cadence">
        <select id="cadence" name="cadence" className={INPUT} defaultValue="">
          <option value="">{t.choose}</option>
          {CADENCES.map((cadence, i) => (
            <option key={cadence} value={cadence}>
              {t.cadences[i]}
            </option>
          ))}
        </select>
      </Field>
      <Field label={t.size} name="yardState">
        <select id="yardState" name="yardState" className={INPUT} defaultValue="">
          <option value="">{t.choose}</option>
          {lawnSizes.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </Field>
      <Field label={t.notes} name="notes" wide>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          maxLength={2000}
          placeholder={t.notesExample}
          className={INPUT}
        />
      </Field>
      <div className="hidden" aria-hidden>
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="space-y-4 sm:col-span-2">
        {status.kind === 'failed' ? (
          <div role="alert" className="rounded-md border-2 border-danger p-4">
            <p className="font-medium text-danger">{status.message}</p>
            {status.fields ? null : (
              <a
                href={fallbackHref}
                className="mt-2 inline-block font-semibold text-brand underline underline-offset-4"
              >
                {t.textInstead}
              </a>
            )}
          </div>
        ) : null}
        <Button
          type="submit"
          variant="accent"
          size="lg"
          disabled={status.kind === 'sending'}
          className="w-full sm:w-auto"
        >
          {status.kind === 'sending' ? t.sending : buttonLabel}
        </Button>
        <p className="text-sm text-ink-muted">{helperText}</p>
      </div>
    </form>
  );
}

type FieldProps = {
  label: string;
  name: string;
  errors?: Record<string, string>;
  wide?: boolean;
  children: ReactNode;
};

function Field({ label, name, errors, wide = false, children }: FieldProps) {
  const error = errors?.[name];
  return (
    <div className={wide ? 'sm:col-span-2' : undefined}>
      <label htmlFor={name} className="mb-1.5 block font-semibold">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${name}-error`} className="mt-1 text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
