import type { ReactNode } from 'react';
import { Photo } from './Photo';

type Props = {
  title: string;
  /** For a script that puts the visitor's name in the title before React starts */
  titleId?: string;
  body: string;
  photo: string;
  alt: string;
  children?: ReactNode;
};

/** The top of every page except the home page. */
export function PageIntro({ title, titleId, body, photo, alt, children }: Props) {
  return (
    <section className="mown grid lg:grid-cols-2">
      <div
        data-move="copy"
        className="flex flex-col justify-center px-5 pb-12 pt-[calc(var(--nav-space)+2.5rem)] sm:px-8 lg:min-h-[32rem] lg:pb-20 lg:pt-32 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:pr-14"
      >
        <h1
          id={titleId}
          suppressHydrationWarning={Boolean(titleId)}
          className="display text-[clamp(2.3rem,1.4rem+3.6vw,4rem)]"
        >
          {title}
        </h1>
        <p className="mt-5 max-w-prose text-lg text-paper/85">{body}</p>
        {children ? <div className="mt-7 flex flex-wrap gap-3">{children}</div> : null}
      </div>
      <div data-move="photo" className="relative min-h-56 overflow-hidden sm:min-h-72">
        <Photo src={photo} alt={alt} sizes="(min-width: 1024px) 50vw, 100vw" eager />
      </div>
    </section>
  );
}
