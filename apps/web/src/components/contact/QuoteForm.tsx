'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import { normalizeLeadAddress } from '@lawnguy/brand/helpers';
import { Button, LinkButton } from '@/components/shared/Button';
import { postLead } from '@/lib/api';
import { withMessage } from '@/lib/contact-href';
import { AddressAutocompleteInput } from './AddressAutocompleteInput';

type Status =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'sent'; name: string }
  | { kind: 'failed'; message: string; fields?: Record<string, string[]> };

type Props = {
  services: string[];
  lawnSizes: string[];
  buttonLabel: string;
  helperText: string;
  /** Winter visitors are asked about spring first */
  spring: boolean;
  /** Link that opens a text or email to Remy. The visitor's answers are added when the form cannot send. */
  textHref: string;
};

const SPRING_LIST = 'Mowing, starting in spring';
const CADENCES = ['Every week', 'Every two weeks', 'Just once', 'Not sure yet'];

const INPUT =
  'w-full rounded-md border border-line bg-bg px-3 py-2.5 text-base text-ink aria-invalid:border-danger focus:border-brand focus:outline-3 focus:outline-brand/40';

/** The form is long, so the thank-you can appear above the screen. Moving focus brings it into view and reads it out. */
const focusOnArrival = (panel: HTMLElement | null) => panel?.focus();

export function QuoteForm({ services, lawnSizes, buttonLabel, helperText, spring, textHref }: Props) {
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [address, setAddress] = useState('');
  const [fallbackHref, setFallbackHref] = useState(textHref);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name) ?? '').trim();
    const input = {
      name: text('name'),
      contact: text('contact'),
      address: normalizeLeadAddress(text('address')),
      serviceNeed: text('serviceNeed') || undefined,
      cadence: text('cadence') || undefined,
      yardState: text('yardState') || undefined,
      notes: text('notes') || undefined,
      website: text('website'),
    };

    setStatus({ kind: 'sending' });
    const result = await postLead(input);
    if (result.ok) {
      setStatus({ kind: 'sent', name: input.name.split(' ')[0]! });
      return;
    }
    const details = [input.serviceNeed, input.cadence, input.notes].filter(Boolean).join('. ');
    setFallbackHref(
      withMessage(textHref, `Hi Remy, it's ${input.name}. I would like a quote for ${input.address}. ${details}`.trim()),
    );
    setStatus({
      kind: 'failed',
      fields: result.error.issues?.fieldErrors,
      message:
        result.status === 400
          ? 'Something is missing. Check the marked boxes and send it again.'
          : result.status === 429
            ? 'Too many requests came in from your connection. Try again later, or text me instead.'
            : 'Your request did not go through. Try again, or send it to me as a text. I filled it in for you.',
    });
  }

  if (status.kind === 'sent') {
    return (
      <div
        ref={focusOnArrival}
        tabIndex={-1}
        className="scroll-mt-[calc(var(--header)+1rem)] rounded-lg bg-surface p-6 text-ink outline-none sm:p-10"
      >
        <h3 className="display text-3xl">Thanks, {status.name}. I&apos;ve got it.</h3>
        <p className="mt-4 text-lg text-ink-soft">
          I&apos;ll read it and get back to you to set up a quick look at the yard. If you have photos, text them to
          me and I can plan ahead.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <LinkButton href={textHref}>Text me photos</LinkButton>
          <Button variant="secondary" onClick={() => setStatus({ kind: 'idle' })}>
            Send another request
          </Button>
        </div>
      </div>
    );
  }

  const errors = status.kind === 'failed' ? status.fields : undefined;
  const invalid = (name: string) => (errors?.[name]?.length ? { 'aria-invalid': true, 'aria-describedby': `${name}-error` } : {});

  return (
    <form onSubmit={onSubmit} className="grid gap-5 rounded-lg bg-surface p-5 text-ink sm:grid-cols-2 sm:p-8">
      <Field label="Your name" name="name" errors={errors}>
        <input id="name" name="name" autoComplete="name" required maxLength={120} className={INPUT} {...invalid('name')} />
      </Field>
      <Field label="Phone number or email" name="contact" errors={errors}>
        <input id="contact" name="contact" autoComplete="tel" required maxLength={200} className={INPUT} {...invalid('contact')} />
      </Field>
      <Field label="Address or street" name="address" errors={errors} wide>
        <AddressAutocompleteInput
          id="address"
          name="address"
          value={address}
          onChange={setAddress}
          required
          maxLength={300}
          className={INPUT}
        />
      </Field>
      <Field label="What do you need?" name="serviceNeed">
        <select id="serviceNeed" name="serviceNeed" className={INPUT} defaultValue={spring ? SPRING_LIST : ''}>
          {spring ? <option>{SPRING_LIST}</option> : <option value="">Choose one</option>}
          {services.map((service) => (
            <option key={service}>{service}</option>
          ))}
          <option>Not sure yet</option>
        </select>
      </Field>
      <Field label="How often?" name="cadence">
        <select id="cadence" name="cadence" className={INPUT} defaultValue="">
          <option value="">Choose one</option>
          {CADENCES.map((cadence) => (
            <option key={cadence}>{cadence}</option>
          ))}
        </select>
      </Field>
      <Field label="Lawn size, if you know it" name="yardState">
        <select id="yardState" name="yardState" className={INPUT} defaultValue="">
          <option value="">Choose one</option>
          {lawnSizes.map((size) => (
            <option key={size}>{size}</option>
          ))}
        </select>
      </Field>
      <Field label="Anything I should know? (optional)" name="notes" wide>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          maxLength={2000}
          placeholder="Very long grass, a slope, a locked gate, a dog"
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
              <a href={fallbackHref} className="mt-2 inline-block font-semibold text-brand underline underline-offset-4">
                Text it to Remy
              </a>
            )}
          </div>
        ) : null}
        <Button type="submit" variant="accent" size="lg" disabled={status.kind === 'sending'} className="w-full sm:w-auto">
          {status.kind === 'sending' ? 'Sending' : buttonLabel}
        </Button>
        <p className="text-sm text-ink-muted">{helperText}</p>
      </div>
    </form>
  );
}

type FieldProps = {
  label: string;
  name: string;
  errors?: Record<string, string[]>;
  wide?: boolean;
  children: ReactNode;
};

function Field({ label, name, errors, wide = false, children }: FieldProps) {
  const error = errors?.[name]?.[0];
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
