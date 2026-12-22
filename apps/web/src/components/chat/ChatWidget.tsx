'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { ChatFlowState, ChatMessage } from '@lawnguy/brand';
import { Icon } from '@/components/shared/Icon';
import { LinkButton } from '@/components/shared/Button';
import { postChat } from '@/lib/api';
import { withMessage } from '@/lib/contact-href';

const INTRO_MESSAGE: ChatMessage = {
  role: 'assistant',
  content: 'Hi! I can get your quote started. Is the yard in Bradford West Gwillimbury?',
};

/** From this question on, the visitor has said enough to send it all to Remy as a text instead. */
const TEXT_FROM = new Set<ChatFlowState['step']>(['name', 'contact', 'address', 'done']);

function textMessage({ step, answers }: ChatFlowState): string {
  if (step === 'done' && answers.address) {
    return `Hi Remy, it's ${answers.name}. Here are photos of my yard at ${answers.address}.`;
  }
  return [
    'Hi Remy, I would like a quote for my lawn.',
    answers.service_need && `I need: ${answers.service_need}.`,
    answers.cadence && `How often: ${answers.cadence}.`,
    answers.yard_state && `The lawn now: ${answers.yard_state}.`,
    `My address is ${answers.address ?? ''}`,
  ]
    .filter(Boolean)
    .join(' ');
}

type Props = {
  /** Opens a text or email to Remy, for when the chat cannot answer */
  textHref: string;
};

export function ChatWidget({ textHref }: Props) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INTRO_MESSAGE]);
  const [flowState, setFlowState] = useState<ChatFlowState | undefined>();
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = input.trim();
    if (!text || busy) return;

    const next: ChatMessage = { role: 'user', content: text };
    const after = [...messages, next];
    setMessages(after);
    setInput('');
    setBusy(true);

    const result = await postChat({ messages: after.slice(-10), flowState });
    setBusy(false);
    setFailed(!result.ok);
    if (!result.ok) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'I could not send that. Try again, or write to Remy directly.' },
      ]);
      return;
    }
    const reply = result.data;
    setFlowState(reply.flowState);
    setMessages((prev) => [...prev, { role: 'assistant', content: reply.reply }]);
  }

  return (
    <>
      <button
        ref={toggleRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close quote helper' : 'Open quote helper'}
        aria-expanded={open}
        className="fixed bottom-4 right-4 z-40 grid h-12 w-12 place-items-center rounded-full bg-brand text-surface shadow-lg transition-transform hover:scale-105 hover:bg-brand-dark md:bottom-5 md:right-5"
      >
        <Icon name={open ? 'X' : 'MessageCircle'} size={22} aria-hidden />
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Quote helper"
          className="fixed bottom-20 right-4 z-40 flex h-[min(28rem,calc(100dvh-11rem))] w-[min(22rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-xl md:right-5"
        >
          <header className="flex items-center justify-between border-b border-line bg-bg px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-ink">Quote helper</p>
              <p className="text-xs text-ink-muted">A few quick questions, then Remy gets your request.</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="text-ink-muted hover:text-ink"
            >
              <Icon name="X" size={18} />
            </button>
          </header>

          <div ref={scrollRef} role="log" aria-live="polite" className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((m, i) => (
              <div
                key={i}
                className={
                  m.role === 'user'
                    ? 'ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-brand px-3 py-2 text-surface'
                    : 'mr-auto max-w-[85%] rounded-2xl rounded-bl-sm bg-surface-alt px-3 py-2 text-ink'
                }
              >
                {m.content}
              </div>
            ))}
            {busy ? (
              <div className="mr-auto max-w-[85%] rounded-2xl rounded-bl-sm bg-surface-alt px-3 py-2 text-ink-muted">
                <span className="sr-only">Writing an answer</span>
                <span aria-hidden>...</span>
              </div>
            ) : null}
            {failed || (flowState && TEXT_FROM.has(flowState.step)) ? (
              <LinkButton href={flowState ? withMessage(textHref, textMessage(flowState)) : textHref} size="sm" variant="secondary">
                <Icon name="MessageCircle" size={16} /> {textHref.startsWith('sms:') ? 'Text Remy' : 'Email Remy'}
              </LinkButton>
            ) : null}
          </div>

          <form onSubmit={send} className="flex items-center gap-2 border-t border-line p-3">
            <input
              ref={inputRef}
              type="text"
              aria-label="Your message"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your answer"
              className="min-w-0 flex-1 rounded-md border border-line bg-bg px-3 py-2 text-base text-ink placeholder:text-ink-muted focus:border-brand focus:outline-3 focus:outline-brand/40"
              maxLength={500}
            />
            <button
              type="submit"
              disabled={busy || input.trim().length === 0}
              className="rounded-md bg-brand px-3 py-2 text-sm font-medium text-surface hover:bg-brand-dark disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      ) : null}
    </>
  );
}
