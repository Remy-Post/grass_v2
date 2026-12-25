import { cn } from '@/lib/cn';

const AVIF_WIDTHS = [480, 1080, 1600, 2560];
const WEBP_WIDTHS = [480, 1600];

type Props = {
  src: string;
  alt: string;
  /** How wide the photo is shown, as in the sizes attribute of an image */
  sizes: string;
  /** For the photo at the top of a page */
  eager?: boolean;
  className?: string;
};

/**
 * Fills its box with a photo. The site's own photos are saved in every size ahead of time, so the server
 * never has to make one while a visitor waits. A picture added in the admin panel is shown as it is.
 */
export function Photo({ src, alt, sizes, eager = false, className }: Props) {
  const name = /^(\/tour\/[\w-]+)-1600\.webp$/.exec(src)?.[1];
  const files = (type: string, widths: number[]) =>
    widths.map((width) => `${name}-${width}.${type} ${width}w`).join(', ');
  return (
    <picture>
      {name ? <source type="image/avif" srcSet={files('avif', AVIF_WIDTHS)} sizes={sizes} /> : null}
      <img
        src={src}
        srcSet={name ? files('webp', WEBP_WIDTHS) : undefined}
        sizes={name ? sizes : undefined}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : 'auto'}
        decoding="async"
        className={cn('absolute inset-0 size-full object-cover', className)}
      />
    </picture>
  );
}
