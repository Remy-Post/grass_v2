import { Archivo } from 'next/font/google';

/** One variable font. The width axis gives the headlines their wide cut without a second download. */
export const archivo = Archivo({
  variable: '--font-archivo',
  subsets: ['latin'],
  axes: ['wdth'],
  display: 'swap',
});
