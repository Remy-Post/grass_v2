'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { ChatFlowState, ChatMessage, Language } from '@lawnguy/brand';
import { Icon } from '@/components/shared/Icon';
import { LinkButton } from '@/components/shared/Button';
import { postChat } from '@/lib/api';
import { withMessage } from '@/lib/contact-href';
import { fill } from '@/lib/i18n';
import { onReturn } from '@/lib/on-return';
import type { Messages } from '@/messages';

type Text = Messages['chat'] & Pick<Messages, 'textRemy' | 'emailRemy'>;

/** From this question on, the visitor has said enough to send it all to Remy as a text instead. */
const TEXT_FROM = new Set<ChatFlowState['step']>(['name', 'contact', 'address', 'done']);

/** Every page is a new document, so a chat that has started waits here for the next one. */
const SAVED_CHAT = 'lawnguy-chat';

type Chat = { open: boolean; messages: ChatMessage[]; flowState?: ChatFlowState };

function savedChat(): Chat | null {
  try {
    return JSON.parse(sessionStorage.getItem(SAVED_CHAT) ?? 'null') as Chat | null;
  } catch {
    return null;
  }
}

function textMessage(t: Text, { step, answers }: ChatFlowState): string {
  const { name = '', address = '' } = answers;
  if (step === 'done' && address) return fill(t.photos, { name, address });
  return [
    t.hello,
    answers.service_need && fill(t.need, answers),
    answers.cadence && fill(t.often, answers),
    answers.yard_state && fill(t.lawn, answers),
    fill(t.address, { address }),
  ]
    .filter(Boolean)
    .join(' ');
}

type Props = {
  /** Opens a text or email to Remy, for when the chat cannot answer */
  textHref: string;
  lang: Language;
  text: Text;
};

export function ChatWidget({ textHref, lang, text: t }: Props) {
  const intro: ChatMessage = { role: 'assistant', content: t.intro };
  const [chat, setChat] = useState<Chat>({ open: false, messages: [] });
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const { open, messages, flowState } = chat;

  const update = (change: (before: Chat) => Partial<Chat>) =>
    setChat((before) => {
      const after = { ...before, ...change(before) };
      try {
        sessionStorage.setItem(SAVED_CHAT, JSON.stringify(after));
      } catch {
        // Without storage the chat only lasts for this page.
      }
      return after;
    });

  useEffect(() => {
    const restore = () => {
      const saved = savedChat();
      if (saved) setChat(saved);
    };
    restore();
    return onReturn(restore);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      update(() => ({ open: false }));
      toggleRef.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, busy]);

  function toggle() {
    update(() => ({ open: !open }));
    // The panel can take the focus once it is no longer hidden.
    if (!open) requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = input.trim();
    if (!content || busy) return;

    const after: ChatMessage[] = [...messages, { role: 'user', content }];
    update(() => ({ messages: after }));
    setInput('');
    setBusy(true);

    const result = await postChat({ messages: after.slice(-10), flowState, language: lang });
    setBusy(false);
    setFailed(!result.ok);
    const reply = result.ok ? result.data.reply : t.failed;
    update((before) => ({
      messages: [...before.messages, { role: 'assistant', content: reply }],
      flowState: result.ok ? result.data.flowState : before.flowState,
    }));
  }

  return (
    <>
      <button
        ref={toggleRef}
        type="button"
        onClick={toggle}
        aria-label={open ? t.close : t.open}
        aria-expanded={open}
        aria-controls="quote-helper"
        className="chat-button fixed z-30 grid size-13 place-items-center rounded-full bg-brand text-surface shadow-lg hover:bg-brand-dark"
      >
        <Icon name={open ? 'X' : 'MessageCircle'} size={22} aria-hidden />
      </button>

      <div
        id="quote-helper"
        role="dialog"
        aria-label={t.title}
        data-open={open || undefined}
        className="chat-panel fixed z-30 flex flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-xl"
      >
        <div className="flex items-start justify-between gap-2 border-b border-line bg-bg py-3 pl-4 pr-2">
          <div>
            <p className="font-semibold text-ink">{t.title}</p>
            <p className="text-sm text-ink-muted">{t.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              update(() => ({ open: false }));
              toggleRef.current?.focus();
            }}
            aria-label={t.close}
            className="grid size-10 shrink-0 place-items-center rounded-full text-ink-muted hover:bg-surface-alt hover:text-ink"
          >
            <Icon name="X" size={18} />
          </button>
        </div>

        <div
          ref={scrollRef}
          role="log"
          aria-live="polite"
          className="flex flex-1 flex-col gap-3 overflow-y-auto overscroll-contain p-4"
        >
          {[intro, ...messages].map((message, i) => (
            <p
              key={i}
              className={
                message.role === 'user'
                  ? 'chat-line max-w-[85%] self-end rounded-2xl rounded-br-sm bg-brand px-3.5 py-2 text-surface'
                  : 'chat-line max-w-[85%] self-start rounded-2xl rounded-bl-sm bg-surface-alt px-3.5 py-2 text-ink'
              }
            >
              {message.content}
            </p>
          ))}
          {busy ? (
            <p className="chat-line self-start rounded-2xl rounded-bl-sm bg-surface-alt px-3.5 py-2 text-ink-muted">
              <span className="sr-only">{t.writing}</span>
              <span aria-hidden>...</span>
            </p>
          ) : null}
          {failed || (flowState && TEXT_FROM.has(flowState.step)) ? (
            <LinkButton
              href={flowState ? withMessage(textHref, textMessage(t, flowState)) : textHref}
              size="sm"
              variant="secondary"
              className="self-start"
            >
              <Icon name="MessageCircle" size={16} />{' '}
              {textHref.startsWith('sms:') ? t.textRemy : t.emailRemy}
            </LinkButton>
          ) : null}
        </div>

        <form onSubmit={send} className="flex items-center gap-2 border-t border-line p-3">
          <input
            ref={inputRef}
            type="text"
            aria-label={t.yourMessage}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={t.placeholder}
            className="min-h-11 min-w-0 flex-1 rounded-full border border-line bg-bg px-4 text-base text-ink placeholder:text-ink-muted focus:border-brand focus:outline-3 focus:outline-brand/40"
            maxLength={500}
          />
          <button
            type="submit"
            disabled={busy || input.trim().length === 0}
            className="min-h-11 rounded-full bg-brand px-4 font-semibold text-surface transition-colors hover:bg-brand-dark disabled:opacity-50"
          >
            {t.send}
          </button>
        </form>
      </div>
    </>
  );
}
