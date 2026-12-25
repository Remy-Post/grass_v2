'use client';

import { createContext, useContext, useEffect, useLayoutEffect } from 'react';
import { THEME_SCRIPT } from '@/lib/theme';
import type { Messages } from '@/messages';
import { Button, LinkButton } from './Button';
import { Scene } from './Scene';

type Help = {
  /** Only what the error page says, so the rest of the text stays out of the browser's download */
  text: Messages['trouble'] & { home: string; textRemy: string };
  homeHref: string;
  textHref: string;
};

const HelpContext = createContext<Help | null>(null);

/** The layout knows the language and the phone number. The error page asks for them here when it needs them. */
export function HelpProvider({ help, children }: { help: Help; children: React.ReactNode }) {
  return <HelpContext value={help}>{children}</HelpContext>;
}

/** Something went wrong while showing a page. The mower has stalled halfway, and the visitor can start it again. */
export function Trouble({ error, again }: { error: Error; again: () => void }) {
  const help = useContext(HelpContext)!;
  useEffect(() => console.error(error), [error]);
  useLayoutEffect(() => {
    // When the server fails, the browser builds the page by itself and skips the scripts written into it.
    if (document.documentElement.dataset.lawnguyTheme) return;
    const script = document.createElement('script');
    script.textContent = THEME_SCRIPT;
    document.head.append(script);
  }, []);
  const { text, homeHref, textHref } = help;
  return (
    <main id="content">
      <title>{text.title}</title>
      <Scene title={text.heading} body={text.body} word={text.scene} stopAt={0.44}>
        <div className="flex flex-wrap gap-3">
          <Button onClick={again} size="lg">
            {text.again}
          </Button>
          <LinkButton href={textHref} variant="secondary" size="lg">
            {text.textRemy}
          </LinkButton>
          <LinkButton href={homeHref} variant="secondary" size="lg">
            {text.home}
          </LinkButton>
        </div>
      </Scene>
    </main>
  );
}
