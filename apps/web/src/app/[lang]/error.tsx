'use client';

import { Trouble } from '@/components/shared/Trouble';

/** Loads the page again from the server. React's own reset would only repeat what just failed. */
export default function PageError({ error }: { error: Error }) {
  return <Trouble error={error} again={() => window.location.reload()} />;
}
