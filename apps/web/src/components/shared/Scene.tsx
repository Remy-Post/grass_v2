import type { ReactNode } from 'react';
import { Container } from './Container';
import { MownSignOff } from './MownSignOff';

type Props = {
  title: string;
  body: string;
  /** The word in the grass. It decorates; the title says what is going on. */
  word: string;
  /** Lets the mower stall on the way */
  stopAt?: number;
  children: ReactNode;
};

/** A page that is one message: not found, something went wrong, offline. The lawn takes up the rest of the screen. */
export function Scene({ title, body, word, stopAt, children }: Props) {
  return (
    <div className="scene">
      <Container className="scene-words">
        <h1 className="display max-w-4xl text-[clamp(2.4rem,1.2rem+4.6vw,5rem)]">{title}</h1>
        <p className="mt-4 max-w-prose text-lg text-ink-soft">{body}</p>
        <div className="mt-6">{children}</div>
      </Container>
      <MownSignOff words={word} scene stopAt={stopAt} />
    </div>
  );
}
