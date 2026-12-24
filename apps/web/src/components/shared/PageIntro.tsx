import Image from 'next/image';
import type { ReactNode } from 'react';

type Props = {
  title: string;
  body: string;
  photo: string;
  alt: string;
  children?: ReactNode;
};

/** The top of every page except the home page. */
export function PageIntro({ title, body, photo, alt, children }: Props) {
  return (
    <section className="mown grid lg:grid-cols-2">
      <div
        data-move="copy"
        className="flex flex-col justify-center px-5 pb-12 pt-[calc(var(--nav-space)+2.5rem)] sm:px-8 lg:min-h-[32rem] lg:pb-20 lg:pt-32 lg:pl-[max(2rem,calc((100vw-72rem)/2+1.5rem))] lg:pr-14"
      >
        <h1 className="display text-[clamp(2.3rem,1.4rem+3.6vw,4rem)]">{title}</h1>
        <p className="mt-5 max-w-prose text-lg text-paper/85">{body}</p>
        {children ? <div className="mt-7 flex flex-wrap gap-3">{children}</div> : null}
      </div>
      <div data-move="photo" className="relative min-h-56 overflow-hidden sm:min-h-72">
        <Image
          src={photo}
          alt={alt}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
    </section>
  );
}
